import path from "node:path";

const uploadsRoot = path.resolve(process.env.UPLOADS_DIR || "uploads");

export const mediaDirectory = path.join(uploadsRoot, "media");
export const privateUploadsDirectory = path.join(uploadsRoot, "private");
