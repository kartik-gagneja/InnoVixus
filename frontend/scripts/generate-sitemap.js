import { writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnv } from "vite";

const root = path.resolve("..");
const env = loadEnv("production", root, "");
const siteUrl = (env.VITE_SITE_URL || "http://localhost:5173").replace(/\/+$/, "");
const routes = [
  "", "about", "services", "technologies", "portfolio", "industries",
  "insights", "careers", "contact", "quote", "faq"
];
const entries = routes.map((route) => `  <url><loc>${siteUrl}/${route}</loc></url>`).join("\n");
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
await writeFile(path.join("public", "sitemap.xml"), xml, "utf8");
