import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export const PAGES = ["index", "prAYNA", "prAnubhav", "prGeoPos", "prKIC", "404"];

/** While developing, the project pages get their words from the same renderer that the build uses. */
const drawProjects: Plugin = {
  name: "draw-projects",
  apply: "serve",
  transformIndexHtml: {
    order: "pre",
    async handler(html, { path, server }) {
      const page = path.replace(/^\/|\.html$/g, "");
      if (!server || !PAGES.slice(1).includes(page)) return html;
      const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
      return html.replace("<!--app-->", () => render(page));
    },
  },
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), drawProjects],
  resolve: { alias: { "@": at("./src") } },
  build: isSsrBuild ? {} : { rollupOptions: { input: Object.fromEntries(PAGES.map((p) => [p, at(`./${p}.html`)])) } },
  server: { port: 5173, strictPort: true, host: "127.0.0.1" },
  preview: { port: 4173, strictPort: true, host: "127.0.0.1" },
}));
