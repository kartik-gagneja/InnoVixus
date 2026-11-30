import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import fs from "node:fs/promises";
import path from "node:path";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { mediaDirectory, privateUploadsDirectory } from "./lib/storage.js";

export async function createApp() {
  const app = express();
  await Promise.all([
    fs.mkdir(privateUploadsDirectory, { recursive: true }),
    fs.mkdir(mediaDirectory, { recursive: true })
  ]);
  app.disable("x-powered-by");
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
  app.use("/media", express.static(mediaDirectory, { dotfiles: "deny", index: false, maxAge: "1d" }));
  app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false }));
  app.use("/api/public", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: "draft-7", legacyHeaders: false }));
  app.get("/api/health", (req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", adminRoutes);
  if (process.env.NODE_ENV === "production") {
    const clientBuild = path.resolve("..", "frontend", "dist");
    app.use(express.static(clientBuild));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path === "/api" || req.path.startsWith("/api/") || req.path.startsWith("/media/")) {
        return next();
      }
      return res.sendFile(path.join(clientBuild, "index.html"), (error) => error && next(error));
    });
  }
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
