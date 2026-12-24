// Puts the real page text into the built HTML, so it can be read before (and without) JavaScript.
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const { render } = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const dist = new URL("../dist/", import.meta.url);
const pages = readdirSync(dist).filter((f) => f.endsWith(".html"));
if (pages.length !== 6) throw new Error(`expected 6 pages, found ${pages.length}: ${pages}`);
// The typeface is asked for together with the page, not only once the styles have come in and name it.
const type = readdirSync(new URL("assets/", dist)).filter((f) => /^mona-sans.*\.woff2$/.test(f));
if (type.length !== 1) throw new Error(`expected one Mona Sans, found ${type.length}: ${type}`);
const preload = `<link rel="preload" href="/assets/${type[0]}" as="font" type="font/woff2" crossorigin>`;
for (const page of pages) {
  const file = new URL(page, dist);
  const html = readFileSync(file, "utf8");
  for (const mark of ["<!--app-->", "</title>"]) if (!html.includes(mark)) throw new Error(`${page} has lost its ${mark}`);
  writeFileSync(file, html.replace("</title>", `</title>\n    ${preload}`).replace("<!--app-->", () => render(page.replace(".html", ""))));
}
rmSync(new URL("../dist-ssr", import.meta.url), { recursive: true });
console.log(`prerendered ${pages.join(", ")}`);
