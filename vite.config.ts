import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "GEMINI_");
  return {
    base: process.env.GITHUB_ACTIONS ? "/less/" : "/",
    plugins: [
      react(),
      {
        name: "hours-assistant",
        configureServer(server) {
          server.middlewares.use("/api/assistant", async (req, res) => {
            const { default: handler } = await import("./api/assistant.ts");
            await handler(req, res, env);
          });
        },
      },
    ],
  };
});
