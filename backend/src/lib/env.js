import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
// Repo-level .env pehle load hoti hai; backend/.env doosra fallback hai.
dotenv.config({ path: path.resolve(serverDirectory, "..", ".env") });
dotenv.config({ path: path.resolve(serverDirectory, ".env") });
