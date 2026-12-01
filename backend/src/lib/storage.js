import path from "node:path";

// Upload root env se configurable hai; public media aur private files alag directories mein rehte hain.
const uploadsRoot = path.resolve(process.env.UPLOADS_DIR || "uploads");

export const mediaDirectory = path.join(uploadsRoot, "media");
export const privateUploadsDirectory = path.join(uploadsRoot, "private");
