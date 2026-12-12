import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { mediaDirectory, privateUploadsDirectory } from "./lib/storage.js";

export async function createApp() {
  const app = express();
  // App start hone se pehle public media aur private resumes ke folders ensure karta hai.
  await Promise.all([
    fs.mkdir(privateUploadsDirectory, { recursive: true }),
    fs.mkdir(mediaDirectory, { recursive: true })
  ]);
  app.disable("x-powered-by");
  // Common HTTP security headers aur allowed frontend origins ke saath credentialed CORS.
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed."));
    },
    credentials: true
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  // Sirf public media static serve hota hai; private uploads direct URL se expose nahi hote.
  app.use("/media", express.static(mediaDirectory, { dotfiles: "deny", index: false, maxAge: "1d" }));
  // Login guessing aur public form/API spam ko rate limit karta hai.
  app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false }));
  // Public reads power multiple sections and should not exhaust the form-submission quota.
  app.use("/api/public", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 1200,
    skip: (req) => req.method !== "GET",
    standardHeaders: "draft-7",
    legacyHeaders: false
  }));
  app.use("/api/public", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    skip: (req) => req.method === "GET",
    standardHeaders: "draft-7",
    legacyHeaders: false
  }));
  app.get("/api/health", (req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
  // API endpoints ko auth, public aur admin route groups mein mount karta hai.
  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", adminRoutes);
  if (process.env.NODE_ENV === "production") {
    // Production mein built React assets serve karta hai; frontend routes ko SPA entry par fallback milta hai.
    const clientBuild = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "dist");
    app.use(express.static(clientBuild));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path === "/api" || req.path.startsWith("/api/") || req.path.startsWith("/media/")) {
        return next();
      }
      return res.sendFile(path.join(clientBuild, "index.html"), (error) => error && next(error));
    });
  }
  // Unknown URL aur thrown errors ko last mein consistent JSON responses mein badalta hai.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
