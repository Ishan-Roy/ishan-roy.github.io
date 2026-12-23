// Puts the real page text into the built HTML, so it can be read before (and without) JavaScript.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const { render } = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const dist = new URL("../dist/", import.meta.url);
const pages = readdirSync(dist).filter((f) => f.endsWith(".html"));
if (pages.length !== 5) throw new Error(`expected 5 pages, found ${pages.length}: ${pages}`);
for (const page of pages) {
  const file = new URL(page, dist);
  const html = readFileSync(file, "utf8");
  if (!html.includes("<!--app-->")) throw new Error(`${page} has lost its <!--app--> marker`);
  writeFileSync(file, html.replace("<!--app-->", () => render(page.replace(".html", ""))));
}
rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true });
console.log(`prerendered ${pages.join(", ")}`);
