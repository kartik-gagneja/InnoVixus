import jwt from "jsonwebtoken";
import { Admin } from "../database/models/index.js";

// Session cookie ka JWT verify karke active admin ko request context mein attach karta hai.
export async function requireAuth(req, res, next) {
  const token = req.cookies?.admin_session;
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select("name email role active");
    if (!admin || !admin.active) return res.status(401).json({ message: "Your session is no longer active." });
    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
    return next(error);
  }
}

// Route ko sirf diye gaye admin roles ke liye allow karta hai.
export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return res.status(403).json({ message: "You do not have permission to perform this action." });
    }
    return next();
  };
}
