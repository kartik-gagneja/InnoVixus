import { Router } from "express";
import multer from "multer";
import path from "node:path";
import crypto from "node:crypto";
import { privateUploadsDirectory } from "../lib/storage.js";
import { contentModels, Application, Inquiry, Subscriber } from "../database/models/index.js";
import { applicationInput, inquiryInput, parseInput } from "../lib/validation.js";
import { notifyTeam } from "../lib/email.js";

const router = Router();
// Resume filename random hota hai; files private directory mein size/type limits ke saath store hoti hain.
const storage = multer.diskStorage({
  destination: (req, file, done) => done(null, privateUploadsDirectory),
  filename: (req, file, done) => done(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const resumeUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const accepted = {
      ".pdf": ["application/pdf"],
      ".doc": ["application/msword", "application/octet-stream"],
      ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/octet-stream"]
    };
    if (!accepted[extension]?.includes(file.mimetype)) {
      const error = new Error("Resume must be a PDF, DOC, or DOCX file.");
      error.status = 400;
      return done(error);
    }
    return done(null, true);
  }
});

// Public listing sirf published content (ya current open jobs) return karti hai; query filters supported hain.
router.get("/:resource", async (req, res) => {
  const Model = contentModels[req.params.resource];
  if (!Model) return res.status(404).json({ message: "Content not found." });
  const filter = { status: req.params.resource === "jobs" ? "open" : "published" };
  if (req.params.resource === "jobs") filter.$or = [{ deadline: null }, { deadline: { $gte: new Date() } }];
  if (req.query.category) filter.category = String(req.query.category).slice(0, 100);
  if (req.query.industry) filter.industry = String(req.query.industry).slice(0, 100);
  if (req.query.technology) filter.technologies = String(req.query.technology).slice(0, 80);
  const records = await Model.find(filter).sort({ featured: -1, sortOrder: 1, publishedAt: -1, updatedAt: -1 }).limit(200).lean();
  return res.json({ items: records });
});

// Homepage/About jaise single published page ko slug se fetch karta hai.
router.get("/pages/:slug", async (req, res) => {
  const page = await contentModels.pages.findOne({ slug: req.params.slug, status: "published" }).lean();
  if (!page) return res.status(404).json({ message: "Page not found." });
  return res.json({ item: page });
});

// Honeypot aur schema validation ke baad inquiry database mein save hoti hai, phir optional email notice.
router.post("/inquiries", async (req, res) => {
  if (req.body.website) return res.status(400).json({ message: "The form could not be submitted." });
  const input = parseInput(inquiryInput, req.body);
  const inquiry = await Inquiry.create(input);
  const notice = await notifyTeam(
    `${input.kind === "quote" ? "New quote request" : "New contact inquiry"} from ${input.name}`,
    [
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone || "Not provided"}`,
      `Service: ${input.service || "Not sure yet"}`,
      `Budget: ${input.budget || "Not provided"}`,
      `Timeline: ${input.timeline || "Not provided"}`,
      "",
      input.message
    ].join("\n")
  );
  const message = notice.configured && !notice.sent
    ? "Your message was saved, but the notification email could not be sent. Our team can still see your request."
    : "Thanks for reaching out. Your message has been received.";
  return res.status(201).json({ message, id: inquiry.id });
});

// Resume receive karke open job verify karta hai; invalid request par uploaded private file cleanup hoti hai.
router.post("/applications", resumeUpload.single("resume"), async (req, res) => {
  if (req.body.website) {
    if (req.file) await import("node:fs/promises").then(({ unlink }) => unlink(req.file.path));
    return res.status(400).json({ message: "The application could not be submitted." });
  }
  if (!req.file) return res.status(400).json({ message: "Please attach your resume (PDF, DOC, or DOCX; up to 5 MB)." });
  try {
    const input = parseInput(applicationInput, { ...req.body, consent: req.body.consent === "true", resume: req.file.filename });
    const job = await contentModels.jobs.findOne({
      _id: input.job,
      status: "open",
      $or: [{ deadline: null }, { deadline: { $gte: new Date() } }]
    }).select("title");
    if (!job) {
      await import("node:fs/promises").then(({ unlink }) => unlink(req.file.path));
      return res.status(400).json({ message: "This role is no longer accepting applications." });
    }
    const application = await Application.create({ ...input, jobTitle: job.title, resumePath: req.file.filename });
    const notice = await notifyTeam(`New application: ${job.title}`, `${input.name} (${input.email}) submitted an application for ${job.title}.`);
    const message = notice.configured && !notice.sent
      ? "Your application was saved, but the notification email could not be sent. The hiring team can still review it."
      : "Your application has been received. Thank you for your interest.";
    return res.status(201).json({ message, id: application.id });
  } catch (error) {
    await import("node:fs/promises").then(({ unlink }) => unlink(req.file.path).catch((cleanupError) => console.error("Resume cleanup failed:", cleanupError.message)));
    throw error;
  }
});

// Email ko unique rakhte hue consented newsletter subscription create ya existing record return karta hai.
router.post("/subscribers", async (req, res) => {
  const input = parseInput(inquiryInput.pick({ email: true, consent: true }), { email: req.body.email, consent: req.body.consent });
  const subscriber = await Subscriber.findOneAndUpdate({ email: input.email }, { $setOnInsert: input }, { new: true, upsert: true, runValidators: true });
  return res.status(201).json({ message: "You’re subscribed to updates.", id: subscriber.id });
});

export default router;
