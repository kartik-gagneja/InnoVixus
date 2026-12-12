import "../lib/env.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Admin, contentModels } from "./models/index.js";

// Initial CMS data; draft records ko admin review ke baad publish kiya ja sakta hai.
const seed = [
  // Home/About page copy, metadata aur company details.
  ["pages", {
    title: "Build what's next with confidence.", slug: "home", category: "home",
    summary: "We combine web, mobile, cloud, AI and security expertise to turn complex requirements into fast, useful and scalable digital products.",
    status: "published", sortOrder: 0
  }],
  ["pages", {
    title: "Creative thinking. Thoughtful engineering.", slug: "about", category: "company", status: "published",
    summary: "From websites and apps to design, AI, cybersecurity, and video, InnoVixus brings creative and technical work together to help businesses move forward.",
    description: "InnoVixus helps businesses shape ideas into useful digital experiences. We bring website and Android/iOS app development together with graphic design, AI-enabled solutions, cybersecurity, and video editing so each part of a project works toward the same goal.",
    mission: "Help businesses turn ideas into useful digital products and creative experiences through thoughtful engineering, design, and secure delivery.",
    vision: "Make reliable, creative technology easier for businesses to use, whether they need a website, mobile app, AI, cybersecurity, or video.",
    body: "From early planning to the finished product, we focus on clear communication, practical decisions, and experiences that are easy to use. Our approach is shaped by your audience, goals, and constraints, not a one-size-fits-all package."
  }],
  // Public service catalog: summary, deliverables aur expected outcome ke saath.
  ["services", [
    ["Web Development", "web-development", "Web platforms", "Fast, clear websites and web applications built around how your business works.", "From your first landing page to a feature-rich customer portal, we design and develop web experiences that are easy to use, simple to manage and ready to grow.", "Business websites and landing pages|Customer portals and web applications|Content management and integrations", "A responsive, accessible web presence that gives customers a clear path to take action."],
    ["Mobile App Development", "mobile-app-development", "Android & iOS", "Useful mobile experiences that put your business in your customers’ hands.", "We shape mobile apps around real journeys, from onboarding and booking to payments, notifications and account management. Each screen is designed for a focused experience on the go.", "Android and iOS application design|Customer journeys and in-app flows|API integration, testing and release support", "A polished mobile product that keeps your service close to the people who rely on it."],
    ["Custom Software Development", "custom-software-development", "Engineering", "Tailored software for processes that deserve more than a spreadsheet.", "When off-the-shelf tools no longer fit, we turn your workflow into dependable software. We map the process, define the right features and build in clear stages.", "Workflow and operations tools|Dashboards, admin panels and automation|Systems integration and scalable architecture", "Software that reduces repetitive work and gives your team a better view of what matters."],
    ["UI/UX & Graphic Design", "ui-ux-design", "Design", "Brand and product design that makes every interaction feel considered.", "We combine visual identity, interface design and user experience thinking so your business looks consistent and customers know what to do next.", "UI/UX strategy and wireframes|Design systems and interface libraries|Brand visuals, social assets and campaign design", "A memorable visual language and digital experience that feels clear from the first click."],
    ["AI Solutions", "ai-solutions", "Artificial intelligence", "Practical AI features and automation for everyday business tasks.", "AI works best when it solves a specific problem. We identify useful opportunities, design the experience around people and connect intelligent features to your existing workflow.", "AI workflow discovery and planning|Content, support and operations automation|Custom AI-enabled product features", "Focused automation that saves time while keeping people in control of important decisions."],
    ["Cybersecurity", "cybersecurity", "Security", "Security-aware products and practical protection for digital operations.", "We help you reduce common risks through safer design, stronger controls and clear technical guidance. Security becomes part of the product, not an afterthought.", "Security review and risk identification|Authentication and data-protection guidance|Secure development practices and hardening", "A stronger foundation for protecting customer trust, business data and day-to-day operations."],
    ["E-commerce Development", "ecommerce-development", "Commerce", "Online stores that make it easy to discover, buy and come back.", "We create commerce journeys that support your products, brand and customers from the first browse through payment, fulfilment and follow-up.", "Storefront design and product journeys|Payments, inventory and platform integrations|Mobile-first conversion improvements", "A dependable store experience that helps customers purchase with confidence."],
    ["Video Editing", "video-editing", "Creative", "On-brand video content for campaigns, products and social channels.", "We shape raw footage and existing brand assets into concise video stories that communicate your message clearly across the channels your customers use.", "Promotional and social video editing|Product explainers and motion graphics|Brand-aligned formats for digital channels", "High-quality visual content that is easy to understand, share and remember."]
  ].map(([title, slug, category, summary, description, includes, outcomes], index) => ({
    title, slug, category, summary, description, includes: includes.split("|"), outcomes,
    status: "published", sortOrder: index
  }))],
  // Technology stack aur service capability records.
  ["technologies", ...[
    ["JavaScript", "Languages"], ["TypeScript", "Languages"], ["Python", "Languages"], ["React", "Frontend"],
    ["Next.js", "Frontend"], ["React Native", "Mobile"], ["Flutter", "Mobile"], ["Node.js", "Backend"],
    ["Express", "Backend"], ["GraphQL", "API"], ["MongoDB", "Databases"], ["PostgreSQL", "Databases"],
    ["Redis", "Databases"], ["AWS", "Cloud"], ["Azure", "Cloud"], ["Docker", "DevOps"],
    ["Kubernetes", "DevOps"], ["GitHub Actions", "DevOps"], ["Figma", "Design"], ["OpenAI", "AI"]
  ].map(([title, category], index) => ({
    title,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    category,
    summary: `${title} is part of the modern technology stack we use to build reliable, scalable digital experiences.`,
    description: `We use ${title} according to the product requirements, with a focus on maintainability, performance, security and a smooth delivery workflow.`,
    status: "published",
    sortOrder: index
  })),
  ...[
    ["Web Development", "Web Development"], ["App Development (Android & iOS)", "Mobile Development"],
    ["Graphic Design", "Design"], ["Artificial Intelligence (AI)", "Artificial Intelligence"],
    ["Cybersecurity", "Security"], ["Video Editing", "Creative"]
  ].map(([title, category], index) => ({
    title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), category,
    status: "published", sortOrder: 14 + index
  }))],
  // Industry examples draft rehte hain jab tak verified company experience add na ho.
  ["industries", ...["Healthcare", "Education", "Finance", "Retail", "Real estate", "Manufacturing", "Logistics", "Travel"].map((title, index) => ({
    title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), summary: "Add relevant, verified industry experience before publishing.", status: "draft", sortOrder: index
  }))],
  // Starter FAQ answers aur editorial draft.
  ["faqs", ...[
    ["How do we get started?", "Share your goals through the contact form and our team can follow up about next steps."],
    ["Can you work with an existing product?", "Engagement scope depends on your needs. Contact us with a brief overview to discuss fit."],
    ["Which technologies do you support?", "Our published technology list should reflect only the tools and platforms the company is prepared to deliver."]
  ].map(([title, body], index) => ({ title, slug: `faq-${index + 1}`, summary: body, status: "draft", sortOrder: index }))],
  ["blogs", { title: "Welcome to our insights", slug: "welcome-to-our-insights", category: "Company news", author: "Editorial team", summary: "An introduction to the ideas and practical guides we plan to share.", body: "Draft article. Add approved editorial content before publishing.", status: "draft" }]
];

try {
  // Admin credentials env se aate hain; password hash karke hi database mein save hota hai.
  await mongoose.connect(process.env.MONGODB_URI);
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim();
  if (!email || !password || !name || password.length < 12 || password === "change-this-before-seeding") {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters in .env before seeding.");
  }
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) await Admin.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: "admin" });
  // $setOnInsert seed ko repeat chalane par existing content overwrite karne se bachata hai.
  for (const [resource, ...records] of seed) {
    for (const record of records) await contentModels[resource].updateOne({ slug: record.slug }, { $setOnInsert: record }, { upsert: true });
  }
  console.log(`Seed complete. Admin account: ${email}`);
} finally {
  await mongoose.disconnect();
}
