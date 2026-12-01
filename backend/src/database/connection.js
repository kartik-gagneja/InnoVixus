import mongoose from "mongoose";

// MongoDB connection ko startup ke waqt establish karta hai; missing URI ko silently ignore nahi karta.
export async function connectDatabase(uri) {
  if (!uri) throw new Error("MONGODB_URI is required.");
  await mongoose.connect(uri);
  return mongoose.connection;
}

// Tests ya graceful shutdown mein active Mongoose connection band karne ke liye.
export async function disconnectDatabase() {
  await mongoose.disconnect();
}
