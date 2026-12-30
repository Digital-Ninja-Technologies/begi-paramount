import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rawBase = process.env.VITE_BASE_PATH ?? "/referral";
const base = rawBase === "/" ? "/" : `/${rawBase.replace(/^\/+|\/+$/g, "")}/`;

function rootRedirectPlugin(target: string): Plugin {
  const noSlash = target.replace(/\/$/, "");
  const redirect = (
    req: { url?: string },
    res: {
      statusCode: number;
      setHeader: (k: string, v: string) => void;
      end: () => void;
    },
    next: () => void,
  ) => {
    const urlPath = (req.url ?? "").split("?")[0];
    if (urlPath === "/" || urlPath === "" || urlPath === noSlash) {
      const qs = req.url?.includes("?")
        ? req.url.slice(req.url.indexOf("?"))
        : "";
      res.statusCode = 302;
      res.setHeader("Location", `${target}${qs}`);
      res.end();
      return;
    }
    next();
  };
  return {
    name: "begi-root-redirect",
    configureServer(server) {
      if (target === "/") return;
      server.middlewares.use(redirect);
    },
    configurePreviewServer(server) {
      if (target === "/") return;
      server.middlewares.use(redirect);
    },
  };
}

export default defineConfig({
  base,
  plugins: [
    rootRedirectPlugin(base),
    devtools(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "#": path.resolve(__dirname, "./src"),
    },
  },
});
