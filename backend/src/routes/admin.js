import { Router } from "express";
import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import { z } from "zod";
import { allowRoles, requireAuth } from "../middleware/auth.js";
import { mediaDirectory, privateUploadsDirectory } from "../lib/storage.js";
import { Admin, Application, contentModels, Inquiry, Subscriber, contentResourceNames } from "../database/models/index.js";
import { parseInput } from "../lib/validation.js";

const router = Router();
// Is router ke har endpoint ke liye valid admin session required hai.
router.use(requireAuth);
// Role groups public submissions, hiring aur CMS ko alag permissions dete hain.
const contentRoles = allowRoles("admin", "editor");
const leadRoles = allowRoles("admin", "support");
const careerRoles = allowRoles("admin", "recruiter");

// CMS create/update payload ka server-side schema aur URL/status constraints.
const contentInput = z.object({
  title: z.string().trim().min(1, "Title is required.").max(180),
  slug: z.string().trim().max(200).optional(),
  category: z.string().trim().max(100).optional(),
  summary: z.string().trim().max(600).optional(),
  description: z.string().trim().max(8000).optional(),
  includes: z.array(z.string().trim().max(300)).optional(),
  outcomes: z.string().trim().max(8000).optional(),
  body: z.string().trim().max(50000).optional(),
  mission: z.string().trim().max(2000).optional(),
  vision: z.string().trim().max(2000).optional(),
  challenge: z.string().trim().max(8000).optional(),
  solution: z.string().trim().max(8000).optional(),
  process: z.string().trim().max(8000).optional(),
  features: z.string().trim().max(8000).optional(),
  outcome: z.string().trim().max(8000).optional(),
  image: z.string().trim().max(1000).refine((value) => !value || value.startsWith("/media/") || /^https?:\/\//i.test(value), "Use an HTTPS image URL or an uploaded media path.").optional(),
  coverImage: z.string().trim().max(1000).refine((value) => !value || value.startsWith("/media/") || /^https?:\/\//i.test(value), "Use an HTTPS image URL or an uploaded media path.").optional(),
  media: z.array(z.string().trim().max(1000).refine((value) => value.startsWith("/media/") || /^https?:\/\//i.test(value), "Use HTTPS media URLs or uploaded media paths.")).max(40).optional(),
  author: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  company: z.string().trim().max(160).optional(),
  location: z.string().trim().max(160).optional(),
  employmentType: z.string().trim().max(80).optional(),
  deadline: z.string().date().nullable().optional(),
  industry: z.string().trim().max(100).optional(),
  technologies: z.array(z.string().trim().max(80)).max(40).optional(),
  tags: z.array(z.string().trim().max(80)).max(40).optional(),
  faqs: z.array(z.object({ question: z.string().trim().max(250), answer: z.string().trim().max(3000) })).max(40).optional(),
  links: z.array(z.object({
    label: z.string().trim().max(80),
    url: z.string().trim().max(1000).refine((value) => /^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value), "Links must use HTTPS or a local path.")
  })).max(20).optional(),
  status: z.enum(["draft", "published", "archived", "open", "closed"]).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(-10000).max(10000).optional(),
  publishedAt: z.string().datetime().nullable().optional(),
  metadata: z.object({ title: z.string().trim().max(180).optional(), description: z.string().trim().max(320).optional() }).optional()
});

// Inquiry/application workflow ke liye allowed status aur internal-note fields.
const statusSchemas = {
  inquiries: z.object({ status: z.enum(["new", "contacted", "qualified", "closed", "spam"]), adminNotes: z.string().trim().max(5000).optional() }),
  applications: z.object({ status: z.enum(["new", "reviewing", "shortlisted", "rejected", "hired"]), adminNotes: z.string().trim().max(5000).optional() })
};

// Client se aayi resource string ko registered CMS model se match karta hai.
function resourceModel(resource) {
  if (!contentResourceNames.includes(resource)) {
    const error = new Error("Content type not found.");
    error.status = 404;
    throw error;
  }
  return contentModels[resource];
}

// Dashboard counters: sensitive workflow counts sirf authorized role ke liye calculate hote hain.
router.get("/dashboard", allowRoles("admin", "editor", "recruiter", "support"), async (req, res) => {
  const canLeads = ["admin", "support"].includes(req.admin.role);
  const canCareers = ["admin", "recruiter"].includes(req.admin.role);
  const [inquiries, applications, projects, services, blogs, jobs] = await Promise.all([
    canLeads ? Inquiry.countDocuments({ status: "new" }) : 0,
    canCareers ? Application.countDocuments({ status: "new" }) : 0,
    contentModels.projects.countDocuments({ status: "published" }),
    contentModels.services.countDocuments({ status: "published" }),
    contentModels.blogs.countDocuments({ status: "published" }),
    contentModels.jobs.countDocuments({ status: "open" })
  ]);
  return res.json({ stats: { newInquiries: inquiries, newApplications: applications, publishedProjects: projects, publishedServices: services, publishedArticles: blogs, openRoles: jobs } });
});

// CMS list endpoint: status/search filters aur bounded pagination.
router.get("/content/:resource", contentRoles, async (req, res) => {
  const Model = resourceModel(req.params.resource);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const filter = {};
  if (req.query.status && ["draft", "published", "archived", "open", "closed"].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) filter.$text = { $search: String(req.query.search).slice(0, 100) };
  const [items, total] = await Promise.all([
    Model.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Model.countDocuments(filter)
  ]);
  return res.json({ items, page, pages: Math.ceil(total / limit), total });
});

// Naya CMS record validate karke create karta hai; slug nahi diya ho to title se generate hota hai.
router.post("/content/:resource", contentRoles, async (req, res) => {
  const Model = resourceModel(req.params.resource);
  const input = parseInput(contentInput, req.body);
  if (!input.slug) input.slug = input.title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const item = await Model.create(input);
  return res.status(201).json({ item });
});

// Partial update ko validate karke requested CMS record par apply karta hai.
router.patch("/content/:resource/:id", contentRoles, async (req, res) => {
  const Model = resourceModel(req.params.resource);
  const input = parseInput(contentInput.partial(), req.body);
  const item = await Model.findByIdAndUpdate(req.params.id, input, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: "Content not found." });
  return res.json({ item });
});

// CMS record delete karta hai aur missing ID par 404 deta hai.
router.delete("/content/:resource/:id", contentRoles, async (req, res) => {
  const Model = resourceModel(req.params.resource);
  const item = await Model.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Content not found." });
  return res.json({ message: "Content deleted." });
});

// Inquiries aur applications ke liye ek hi role-aware list/update/delete route pattern.
for (const [resource, Model, roles] of [
  ["inquiries", Inquiry, leadRoles],
  ["applications", Application, careerRoles]
]) {
  router.get(`/${resource}`, roles, async (req, res) => {
    // Inbox search ko regex-special characters se escape karke bounded page return hota hai.
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const filter = {};
    if (req.query.status && statusSchemas[resource].shape.status.options.includes(req.query.status)) filter.status = req.query.status;
    if (req.query.search) {
      const search = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["name", "email", resource === "inquiries" ? "service" : "jobTitle"].map((key) => ({ [key]: { $regex: search, $options: "i" } }));
    }
    const [items, total] = await Promise.all([
      Model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Model.countDocuments(filter)
    ]);
    return res.json({ items, page, pages: Math.ceil(total / limit), total });
  });

  router.patch(`/${resource}/:id`, roles, async (req, res) => {
    const input = parseInput(statusSchemas[resource], req.body);
    const item = await Model.findByIdAndUpdate(req.params.id, input, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Record not found." });
    return res.json({ item });
  });

  router.delete(`/${resource}/:id`, roles, async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Record not found." });
    if (resource === "applications") {
      // Application delete ke saath private resume bhi remove hota hai; missing file acceptable hai.
      try {
        await fs.unlink(path.resolve(privateUploadsDirectory, item.resumePath));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    await item.deleteOne();
    return res.json({ message: "Record deleted." });
  });
}

// Newsletter list mein email search aur pagination.
router.get("/subscribers", allowRoles("admin", "support"), async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const search = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.email = { $regex: search, $options: "i" };
  }
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const [items, total] = await Promise.all([
    Subscriber.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Subscriber.countDocuments(filter)
  ]);
  return res.json({ items, page, pages: Math.ceil(total / limit), total });
});

// Subscriber ko list se permanently remove karta hai.
router.delete("/subscribers/:id", allowRoles("admin", "support"), async (req, res) => {
  const subscriber = await Subscriber.findByIdAndDelete(req.params.id);
  if (!subscriber) return res.status(404).json({ message: "Subscriber not found." });
  return res.json({ message: "Subscriber removed." });
});

// Auth middleware ke through current admin profile read/update endpoints.
router.get("/profile", async (req, res) => res.json({ admin: req.admin }));

router.patch("/profile", async (req, res) => {
  const input = parseInput(z.object({ name: z.string().trim().min(1).max(120) }), req.body);
  const admin = await Admin.findByIdAndUpdate(req.admin.id, input, { new: true, runValidators: true }).select("name email role");
  return res.json({ admin });
});

// Sirf admin naye role-based account create kar sakta hai; password hash karke save hota hai.
router.post("/admins", allowRoles("admin"), async (req, res) => {
  const input = parseInput(z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254),
    password: z.string().min(12).max(200),
    role: z.enum(["admin", "editor", "recruiter", "support"])
  }), req.body);
  const bcrypt = await import("bcryptjs");
  const admin = await Admin.create({ name: input.name, email: input.email, passwordHash: await bcrypt.hash(input.password, 12), role: input.role });
  return res.status(201).json({ admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
});

// Admin-only account listing aur role/active-status management.
router.get("/admins", allowRoles("admin"), async (req, res) => {
  const admins = await Admin.find().select("name email role active createdAt").sort({ createdAt: 1 }).lean();
  return res.json({ items: admins });
});

router.patch("/admins/:id", allowRoles("admin"), async (req, res) => {
  const input = parseInput(z.object({
    role: z.enum(["admin", "editor", "recruiter", "support"]).optional(),
    active: z.boolean().optional()
  }).refine((value) => Object.keys(value).length > 0, "Provide a role or active status."), req.body);
  if (req.params.id === req.admin.id && (input.active === false || input.role && input.role !== "admin")) {
    return res.status(400).json({ message: "You cannot deactivate or remove your own administrator access." });
  }
  const admin = await Admin.findByIdAndUpdate(req.params.id, input, { new: true, runValidators: true }).select("name email role active");
  if (!admin) return res.status(404).json({ message: "Administrator not found." });
  return res.json({ admin });
});

// Apna account delete karne se rokta hai, warna admin access accidentally lock ho sakta hai.
router.delete("/admins/:id", allowRoles("admin"), async (req, res) => {
  if (req.params.id === req.admin.id) return res.status(400).json({ message: "You cannot delete your own account." });
  const admin = await Admin.findByIdAndDelete(req.params.id);
  if (!admin) return res.status(404).json({ message: "Administrator not found." });
  return res.json({ message: "Administrator removed." });
});

// Publicly served media ke liye separate directory, random filenames aur strict file checks.
const mediaStorage = multer.diskStorage({
  destination: (req, file, done) => done(null, mediaDirectory),
  filename: (req, file, done) => done(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const mediaUpload = multer({
  storage: mediaStorage,
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    const extensions = { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"], "image/avif": [".avif"] };
    const extension = path.extname(file.originalname).toLowerCase();
    if (!extensions[file.mimetype]?.includes(extension)) {
      const error = new Error("Upload a matching JPG, PNG, WEBP, or AVIF image up to 8 MB.");
      error.status = 400;
      return done(error);
    }
    return done(null, true);
  }
});

// CMS editor se image upload karke browser ko public media URL return karta hai.
router.post("/uploads", contentRoles, mediaUpload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  return res.status(201).json({ url: `/media/${req.file.filename}`, filename: req.file.originalname });
});

// Private resume sirf hiring roles ko download karne deta hai; file ka public URL expose nahi hota.
router.get("/applications/:id/resume", careerRoles, async (req, res) => {
  const application = await Application.findById(req.params.id).select("resumePath");
  if (!application) return res.status(404).json({ message: "Application not found." });
  const resumePath = path.resolve(privateUploadsDirectory, application.resumePath);
  return res.download(resumePath, (error) => {
    if (error && !res.headersSent) res.status(error.code === "ENOENT" ? 404 : 500).json({ message: error.code === "ENOENT" ? "Resume file not found." : "Unable to download resume." });
  });
});

export default router;
