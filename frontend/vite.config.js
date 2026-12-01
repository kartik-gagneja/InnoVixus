import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  envDir: "..",
  server: {
    // Local dev mein API aur media requests backend server (port 5000) tak forward hoti hain.
    proxy: { "/api": "http://localhost:5000", "/media": "http://localhost:5000" }
  }
});
