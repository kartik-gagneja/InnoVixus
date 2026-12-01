import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import path from "node:path";

describe("website API", () => {
  let database;
  let request;
  let adminAgent;
  let recruiterAgent;
  let Admin;
  let Inquiry;
  let Application;
  let contentModels;
  let applicationId;

  // Har test ke liye isolated MongoDB, Express app aur role-specific cookie agents tayyar hote hain.
  before(async () => {
    process.env.JWT_SECRET = "test-secret-with-more-than-thirty-two-characters";
    process.env.CLIENT_ORIGIN = "http://localhost:5173";
    delete process.env.SMTP_HOST;
    database = await MongoMemoryServer.create();
    await mongoose.connect(database.getUri());
    ({ Admin, Inquiry, Application, contentModels } = await import("../src/database/models/index.js"));
    const { createApp } = await import("../src/app.js");
    const supertest = (await import("supertest")).default;
    request = supertest(await createApp());
    adminAgent = supertest.agent(await createApp());
    recruiterAgent = supertest.agent(await createApp());
    const passwordHash = await bcrypt.hash("safe-test-password-2026", 4);
    await Admin.create([
      { name: "Test Admin", email: "admin@example.test", passwordHash, role: "admin" },
      { name: "Test Recruiter", email: "recruiter@example.test", passwordHash, role: "recruiter" }
    ]);
  });

  // Resume fixture, database aur temporary uploads test suite ke baad clean up hote hain.
  after(async () => {
    const privateUploads = path.resolve("uploads", "private");
    if (applicationId) {
      const application = await Application.findById(applicationId).catch(() => null);
      if (application?.resumePath) await fs.unlink(path.join(privateUploads, application.resumePath)).catch(() => {});
    }
    await mongoose.disconnect();
    await database?.stop();
    await fs.rmdir(privateUploads).catch(() => {});
    await fs.rmdir(path.resolve("uploads", "media")).catch(() => {});
    await fs.rmdir(path.resolve("uploads")).catch(() => {});
  });

  // Health endpoint aur public listing verify karte hain ki draft content expose na ho.
  it("serves health and only published public content", async () => {
    const service = await contentModels.services.create({ title: "Test service", slug: "test-service", status: "published" });
    await contentModels.services.create({ title: "Private draft", slug: "private-draft", status: "draft" });
    const health = await request.get("/api/health").expect(200);
    assert.equal(health.body.database, "connected");
    const response = await request.get("/api/public/services").expect(200);
    assert.deepEqual(response.body.items.map((item) => item._id), [service.id]);
  });

  // Invalid inquiry reject honi chahiye; valid quote persist hokar new status mein aati hai.
  it("validates and stores contact inquiries", async () => {
    await request.post("/api/public/inquiries").send({ name: "Taylor", email: "invalid", message: "A valid message", consent: true }).expect(400);
    assert.equal(await Inquiry.countDocuments(), 0);
    await request.post("/api/public/inquiries").send({
      name: "Taylor Example", email: "taylor@example.test", service: "Web development",
      message: "I would like to discuss a new project.", consent: true, kind: "quote", budget: "$5k–$15k"
    }).expect(201);
    assert.equal(await Inquiry.countDocuments({ kind: "quote", status: "new" }), 1);
  });

  // Login/session, CMS publish flow aur editor/recruiter ke role permissions check karta hai.
  it("protects the CMS and supports role-aware content publishing", async () => {
    await request.get("/api/admin/dashboard").expect(401);
    await adminAgent.post("/api/auth/login").send({ email: "admin@example.test", password: "safe-test-password-2026" }).expect(200);
    const session = await adminAgent.get("/api/auth/me").expect(200);
    assert.equal(session.body.admin.role, "admin");
    const created = await adminAgent.post("/api/admin/content/pages").send({
      title: "Test landing page", slug: "test-landing-page", summary: "Editable content.", status: "draft"
    }).expect(201);
    await request.get("/api/public/pages").expect(200);
    await adminAgent.patch(`/api/admin/content/pages/${created.body.item._id}`).send({
      title: "Updated landing page", summary: "Updated public copy.", status: "published"
    }).expect(200);
    const publicPage = await request.get("/api/public/pages").expect(200);
    assert(publicPage.body.items.some((page) => page.slug === "test-landing-page" && page.title === "Updated landing page" && page.summary === "Updated public copy."));
    const updatedService = await contentModels.services.create({
      title: "Editable service", slug: "editable-service", status: "published", includes: ["Original item"]
    });
    await adminAgent.patch(`/api/admin/content/services/${updatedService.id}`).send({
      includes: ["Updated deliverable"], outcomes: "Updated outcome."
    }).expect(200);
    const publicServices = await request.get("/api/public/services").expect(200);
    const publicService = publicServices.body.items.find((service) => service.slug === "editable-service");
    assert.deepEqual(publicService.includes, ["Updated deliverable"]);
    assert.equal(publicService.outcomes, "Updated outcome.");
    await adminAgent.patch(`/api/admin/content/services/${updatedService.id}`).send({ includes: [], outcomes: "" }).expect(200);
    const clearedService = await contentModels.services.findById(updatedService.id).lean();
    assert.deepEqual(clearedService.includes, []);
    assert.equal(clearedService.outcomes, "");
    const datedJob = await contentModels.jobs.create({
      title: "Editable job", slug: "editable-job", status: "draft", deadline: new Date("2030-01-01")
    });
    await adminAgent.patch(`/api/admin/content/jobs/${datedJob.id}`).send({ deadline: null }).expect(200);
    assert.equal((await contentModels.jobs.findById(datedJob.id).lean()).deadline, null);
    await recruiterAgent.post("/api/auth/login").send({ email: "recruiter@example.test", password: "safe-test-password-2026" }).expect(200);
    await recruiterAgent.get("/api/admin/content/services").expect(403);
    await recruiterAgent.get("/api/admin/applications").expect(200);
    await adminAgent.post("/api/auth/logout").expect(200);
    await adminAgent.get("/api/admin/dashboard").expect(401);
  });

  // Resume upload, recruiter-only review/download aur application cleanup ka end-to-end coverage.
  it("accepts a resume for an open role and restricts candidate access by role", async () => {
    const job = await contentModels.jobs.create({ title: "QA Engineer", slug: "qa-engineer", status: "open" });
    const application = await request.post("/api/public/applications")
      .field("job", job.id)
      .field("name", "Jordan Candidate")
      .field("email", "jordan@example.test")
      .field("consent", "true")
      .attach("resume", Buffer.from("%PDF-1.4\nDemo resume\n%%EOF"), { filename: "resume.pdf", contentType: "application/pdf" })
      .expect(201);
    applicationId = application.body.id;
    await recruiterAgent.get("/api/admin/applications").expect(200);
    await recruiterAgent.get(`/api/admin/applications/${applicationId}/resume`).expect(200);
    await recruiterAgent.patch(`/api/admin/applications/${applicationId}`).send({ status: "shortlisted", adminNotes: "Review complete." }).expect(200);
    await adminAgent.post("/api/auth/login").send({ email: "admin@example.test", password: "safe-test-password-2026" }).expect(200);
    await adminAgent.delete(`/api/admin/applications/${applicationId}`).expect(200);
    assert.equal(await Application.countDocuments({ _id: applicationId }), 0);
    applicationId = null;
  });
});
