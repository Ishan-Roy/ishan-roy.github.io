// Rebuilds assets/js/signpost.js = hairline kernel (unchanged) + page shim + the signpost figure.
// Usage: node .hairline-work/build-bundle.mjs   (run from the project root)
import { readFileSync, writeFileSync } from "node:fs";
const prev = readFileSync("assets/js/signpost.js", "utf8");
const end = prev.indexOf("/* /hairline kernel */");
if (end < 0) throw new Error("kernel end marker not found");
const kernel = prev.slice(0, end + "/* /hairline kernel */".length);
const figure = readFileSync(".hairline-work/signpost.js", "utf8");
const shim = `

/* mount shim: the page, not the bench, hosts the figure.
   It also publishes window.IRSignpost so the route plates and the arms can point at each other:
   point(i) swings arm i (or -1 for rest), on(fn) hears which arm is active, current is the active arm. */
window.hairline = function (figure) {
  var stage = document.getElementById("signpost");
  if (!stage) return;
  HL.inject(document);
  stage.setAttribute("data-hairline", figure.name);
  var svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  var listeners = [], current = -1;
  var read = {
    set textContent(v) {
      current = v === "rest" ? -1 : parseInt(v, 10) - 1;
      listeners.forEach(function (f) { f(current); });
    },
    get textContent() { return current < 0 ? "rest" : "0" + (current + 1); }
  };
  var api = figure.mount({ stage: stage, svg: svg, read: read }, figure.range[1]);
  window.IRSignpost = {
    stage: stage,
    point: function (i) { api.point(i); },
    on: function (f) { listeners.push(f); },
    get current() { return current; }
  };
};
`;
writeFileSync("assets/js/signpost.js", kernel + shim + "(function () {\n" + figure.trimEnd() + "\n\n})();\n");
console.log("signpost bundle written", (kernel.length + shim.length + figure.length), "bytes");
