import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { Admin } from "../database/models/index.js";
import { requireAuth } from "../middleware/auth.js";
import { parseInput } from "../lib/validation.js";

const router = Router();
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(12, "Use at least 12 characters.").max(200)
});

// Session cookie ko HTTP-only rakhta hai; production cross-site setup env ke hisaab se secure hota hai.
function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SECURE === "true" ? "none" : "lax",
    maxAge: 8 * 60 * 60 * 1000,
    path: "/"
  };
}

// Credentials validate, password hash compare aur signed session cookie issue karta hai.
router.post("/login", async (req, res) => {
  const input = parseInput(loginSchema, req.body);
  const admin = await Admin.findOne({ email: input.email.toLowerCase(), active: true }).select("+passwordHash");
  if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  const token = jwt.sign({ sub: admin.id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "8h" });
  res.cookie("admin_session", token, sessionCookieOptions());
  return res.json({ admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
});

// Browser ka admin session cookie clear karke logout complete karta hai.
router.post("/logout", (req, res) => {
  res.clearCookie("admin_session", { httpOnly: true, secure: process.env.COOKIE_SECURE === "true", sameSite: process.env.COOKIE_SECURE === "true" ? "none" : "lax", path: "/" });
  return res.json({ message: "You have been signed out." });
});

// Current cookie se authenticated admin ka basic profile frontend ko deta hai.
router.get("/me", requireAuth, (req, res) => res.json({ admin: req.admin }));

// Current password verify karke naya hash save karta hai; phir purana session invalidate hota hai.
router.patch("/password", requireAuth, async (req, res) => {
  const input = parseInput(passwordSchema, req.body);
  const admin = await Admin.findById(req.admin.id).select("+passwordHash");
  if (!(await bcrypt.compare(input.currentPassword, admin.passwordHash))) {
    return res.status(400).json({ message: "Current password is incorrect." });
  }
  admin.passwordHash = await bcrypt.hash(input.newPassword, 12);
  await admin.save();
  res.clearCookie("admin_session", { httpOnly: true, secure: process.env.COOKIE_SECURE === "true", sameSite: process.env.COOKIE_SECURE === "true" ? "none" : "lax", path: "/" });
  return res.json({ message: "Password updated. Please sign in again." });
});

export default router;
