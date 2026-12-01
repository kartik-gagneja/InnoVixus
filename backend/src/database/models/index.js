import mongoose from "mongoose";

const { Schema } = mongoose;

// Shared fields ka schema: pages, services, projects, jobs aur baaki CMS resources isi shape ko use karte hain.
const contentSchema = new Schema(
  {
    title: { type: String, trim: true, maxlength: 180 },
    slug: { type: String, trim: true, lowercase: true, maxlength: 200 },
    category: { type: String, trim: true, maxlength: 100 },
    summary: { type: String, trim: true, maxlength: 600 },
    description: { type: String, trim: true, maxlength: 8000 },
    includes: [{ type: String, trim: true, maxlength: 300 }],
    outcomes: { type: String, trim: true, maxlength: 8000 },
    body: { type: String, trim: true, maxlength: 50000 },
    mission: { type: String, trim: true, maxlength: 2000 },
    vision: { type: String, trim: true, maxlength: 2000 },
    challenge: { type: String, trim: true, maxlength: 8000 },
    solution: { type: String, trim: true, maxlength: 8000 },
    process: { type: String, trim: true, maxlength: 8000 },
    features: { type: String, trim: true, maxlength: 8000 },
    outcome: { type: String, trim: true, maxlength: 8000 },
    image: { type: String, trim: true, maxlength: 1000 },
    coverImage: { type: String, trim: true, maxlength: 1000 },
    media: [{ type: String, trim: true, maxlength: 1000 }],
    author: { type: String, trim: true, maxlength: 120 },
    role: { type: String, trim: true, maxlength: 120 },
    company: { type: String, trim: true, maxlength: 160 },
    location: { type: String, trim: true, maxlength: 160 },
    employmentType: { type: String, trim: true, maxlength: 80 },
    deadline: Date,
    industry: { type: String, trim: true, maxlength: 100 },
    technologies: [{ type: String, trim: true, maxlength: 80 }],
    tags: [{ type: String, trim: true, maxlength: 80 }],
    faqs: [{ question: { type: String, trim: true, maxlength: 250 }, answer: { type: String, trim: true, maxlength: 3000 } }],
    links: [{ label: { type: String, trim: true, maxlength: 80 }, url: { type: String, trim: true, maxlength: 1000 } }],
    status: { type: String, enum: ["draft", "published", "archived", "open", "closed"], default: "draft" },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    publishedAt: Date,
    metadata: {
      title: { type: String, trim: true, maxlength: 180 },
      description: { type: String, trim: true, maxlength: 320 }
    }
  },
  { timestamps: true, strict: true }
);

contentSchema.index({ slug: 1 }, { unique: true, sparse: true });
contentSchema.index({ status: 1, sortOrder: 1, updatedAt: -1 });
contentSchema.index({ title: "text", summary: "text", description: "text", body: "text" });

// Resource name se matching Mongoose model banata hai; existing model ho to reuse karta hai.
const resourceNames = ["services", "projects", "technologies", "industries", "blogs", "jobs", "testimonials", "team", "faqs", "pages"];
export const contentModels = Object.fromEntries(
  resourceNames.map((name) => [name, mongoose.models[name] || mongoose.model(name, contentSchema, name)])
);

// Admin login/access data; password hash query mein explicitly maangne tak select nahi hota.
const adminSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "editor", "recruiter", "support"], default: "editor" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Public contact/quote form submissions aur admin follow-up details.
const inquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 40 },
    service: { type: String, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    budget: { type: String, trim: true, maxlength: 80 },
    timeline: { type: String, trim: true, maxlength: 80 },
    kind: { type: String, enum: ["contact", "quote"], default: "contact" },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: ["new", "contacted", "qualified", "closed", "spam"], default: "new" },
    adminNotes: { type: String, trim: true, maxlength: 5000 }
  },
  { timestamps: true }
);

// Candidate application metadata; resume ka content private storage mein alag file ke roop mein rehta hai.
const applicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "jobs" },
    jobTitle: { type: String, required: true, trim: true, maxlength: 180 },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 40 },
    resumePath: { type: String, required: true },
    coverLetter: { type: String, trim: true, maxlength: 5000 },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: ["new", "reviewing", "shortlisted", "rejected", "hired"], default: "new" },
    adminNotes: { type: String, trim: true, maxlength: 5000 }
  },
  { timestamps: true }
);

// Consent record ke saath newsletter subscribers; email unique rakha gaya hai.
const subscriberSchema = new Schema(
  { email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 }, consent: { type: Boolean, required: true } },
  { timestamps: true }
);

export const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
export const Inquiry = mongoose.models.Inquiry || mongoose.model("Inquiry", inquirySchema);
export const Application = mongoose.models.Application || mongoose.model("Application", applicationSchema);
export const Subscriber = mongoose.models.Subscriber || mongoose.model("Subscriber", subscriberSchema);

export const contentResourceNames = resourceNames;
