import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin, contentModels } from "./models/index.js";

const seed = [
  ["pages", {
    title: "Technology that moves your ideas forward.", slug: "home", category: "home",
    summary: "We bring product thinking, design and engineering together to turn ambitious plans into useful digital experiences.",
    status: "published", sortOrder: 0
  }],
  ["pages", {
    title: "About InnoVixus", slug: "about", category: "company", status: "published",
    summary: "A technology partner focused on thoughtful digital products and dependable engineering.",
    description: "We help ambitious teams turn complex ideas into useful digital experiences. Replace this introduction with your verified company history, mission, vision and values.",
    mission: "Help teams turn worthwhile ideas into clear, accessible and dependable digital experiences.",
    vision: "A future where technology makes meaningful progress easier to achieve.",
    body: "Our approach brings discovery, design, engineering and ongoing support together. We work collaboratively, communicate clearly and tailor each engagement to the needs of the team."
  }],
  ["services", ...["Web development", "Mobile app development", "Software development", "UI/UX & design", "AI & data", "Cloud & DevOps", "Cybersecurity", "IT infrastructure", "E-commerce", "Maintenance & support"].map((title, index) => ({
    title, slug: title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    category: ["Engineering", "Engineering", "Engineering", "Design", "Data", "Cloud", "Security", "Infrastructure", "Commerce", "Support"][index],
    summary: `Explore ${title.toLowerCase()} capabilities shaped around your product goals.`,
    description: "Draft description: add approved scope, deliverables, process, supported technologies and FAQs before publishing.",
    status: "draft", sortOrder: index
  }))],
  ["technologies", ...[
    ["JavaScript", "Languages"], ["TypeScript", "Languages"], ["Python", "Languages"], ["React", "Frontend"],
    ["Next.js", "Frontend"], ["Node.js", "Backend"], ["Express", "Backend"], ["MongoDB", "Databases"],
    ["PostgreSQL", "Databases"], ["AWS", "Cloud"], ["Azure", "Cloud"], ["Docker", "DevOps"],
    ["GitHub Actions", "DevOps"], ["Figma", "Design"]
  ].map(([title, category], index) => ({ title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), category, status: "draft", sortOrder: index }))],
  ["industries", ...["Healthcare", "Education", "Finance", "Retail", "Real estate", "Manufacturing", "Logistics", "Travel"].map((title, index) => ({
    title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), summary: "Add relevant, verified industry experience before publishing.", status: "draft", sortOrder: index
  }))],
  ["faqs", ...[
    ["How do we get started?", "Share your goals through the contact form and our team can follow up about next steps."],
    ["Can you work with an existing product?", "Engagement scope depends on your needs. Contact us with a brief overview to discuss fit."],
    ["Which technologies do you support?", "Our published technology list should reflect only the tools and platforms the company is prepared to deliver."]
  ].map(([title, body], index) => ({ title, slug: `faq-${index + 1}`, summary: body, status: "draft", sortOrder: index }))],
  ["blogs", { title: "Welcome to our insights", slug: "welcome-to-our-insights", category: "Company news", author: "Editorial team", summary: "An introduction to the ideas and practical guides we plan to share.", body: "Draft article. Add approved editorial content before publishing.", status: "draft" }]
];

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim();
  if (!email || !password || !name || password.length < 12 || password === "change-this-before-seeding") {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters in .env before seeding.");
  }
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) await Admin.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: "admin" });
  for (const [resource, ...records] of seed) {
    for (const record of records) await contentModels[resource].updateOne({ slug: record.slug }, { $setOnInsert: record }, { upsert: true });
  }
  console.log(`Seed complete. Admin account: ${email}`);
} finally {
  await mongoose.disconnect();
}
