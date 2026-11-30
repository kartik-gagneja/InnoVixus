import "./lib/env.js";
import { createApp } from "./app.js";
import { connectDatabase } from "./database/connection.js";
const port = Number(process.env.PORT || 5000);

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw new Error("MONGODB_URI and JWT_SECRET must be set in the environment.");
}
if (process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must be at least 32 characters.");

try {
  await connectDatabase(process.env.MONGODB_URI);
  const app = await createApp();
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Unable to connect to MongoDB:", error.message);
  process.exitCode = 1;
}
