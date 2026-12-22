// Rebuilds assets/js/signpost.js (hairline kernel, unchanged + page shim + signpost figure)
// and assets/js/figures.js (the other figures, which use that kernel).
// Usage: node .hairline-work/build-bundle.mjs   (run from the project root)
import { readFileSync, writeFileSync } from "node:fs";
const prev = readFileSync("assets/js/signpost.js", "utf8");
const end = prev.indexOf("/* /hairline kernel */");
if (end < 0) throw new Error("kernel end marker not found");
const kernel = prev.slice(0, end + "/* /hairline kernel */".length);
const wrap = (name) => "(function () {\n" + readFileSync(`.hairline-work/${name}.js`, "utf8").trimEnd() + "\n\n})();\n";
const shim = `

/* mount shim: the page, not the bench, hosts the figures.
   A figure mounts into #signpost or into [data-figure="<its name>"]; its read-out goes to the
   [data-read] caption beside it. The signpost also publishes window.IRSignpost so the route plates
   and the arms can point at each other: point(i) swings arm i (or -1 for rest), on(fn) hears which
   arm is active, current is the active arm. */
window.hairline = function (figure) {
  var post = figure.name === "signpost";
  var stage = post ? document.getElementById("signpost") : document.querySelector('[data-figure="' + figure.name + '"]');
  if (!stage) return;
  HL.inject(document);
  stage.setAttribute("data-hairline", figure.name);
  var svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  var out = post ? null : stage.parentNode.querySelector("[data-read]");
  var listeners = [], current = -1, said = "rest";
  var read = {
    set textContent(v) {
      said = v;
      if (out) out.textContent = v === "rest" ? out.getAttribute("data-rest") : v;
      if (!post) return;
      current = v === "rest" ? -1 : parseInt(v, 10) - 1;
      listeners.forEach(function (f) { f(current); });
    },
    get textContent() { return said; }
  };
  var api = figure.mount({ stage: stage, svg: svg, read: read }, figure.range[1]);
  if (post) {
    window.IRSignpost = {
      stage: stage,
      point: function (i) { api.point(i); },
      on: function (f) { listeners.push(f); },
      get current() { return current; }
    };
    return;
  }
  /* one unhurried lap the first time the figure is properly on screen, so it shows what it does.
     A real pointer ends it at once; reduced motion never starts it. */
  if (!("IntersectionObserver" in window) || HL.reducedMotion()) return;
  var lap = null, touched = false;
  var seen = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    seen.disconnect();
    if (touched) return;
    lap = HL.tour(stage, figure.tour, function (i) { if (i === figure.tour.length - 1) lap.stop(); });
  }, { threshold: 0.75 });
  var stop = function (e) {
    if (e.pointerType === "ghost") return;
    touched = true;
    if (lap) lap.stop();
  };
  stage.addEventListener("pointerenter", stop);
  stage.addEventListener("pointerdown", stop);
  seen.observe(stage);
};
`;
writeFileSync("assets/js/signpost.js", kernel + shim + wrap("signpost"));
writeFileSync("assets/js/figures.js",
  "/* Hairline figures: domains, personas, lungs, register. Sources in .hairline-work; needs signpost.js (the engine) first. */\n" +
  "if (window.HL) {\n" + ["domains", "personas", "lungs", "register"].map(wrap).join("") + "}\n");
console.log("bundles written");
