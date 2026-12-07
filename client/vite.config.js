import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    // The browser talks only to :3000, so cookies work without any CORS setup.
    proxy: { "/api": "https://chatbot-mern-project.onrender.com/" },
  },
});
