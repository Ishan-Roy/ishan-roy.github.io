import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/index.css";
import { App } from "./App";
import { startViewing } from "./facts/view";
import { startReading } from "./translator/store";

const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
// The page is drawn for Business first; anyone who asked for IT is moved over once React has taken hold.
requestAnimationFrame(() => {
  startReading();
  startViewing();
});

// Paper gets the plain layout, and the screen gets its own and the reader's place back afterwards.
const page = document.documentElement;
let lent = false;
let at: number | null = null;
addEventListener("beforeprint", () => {
  at ??= scrollY; // the page is much shorter on paper, and that moves it
  lent ||= !page.hasAttribute("data-flat");
  page.dataset.flat = "";
});
addEventListener("afterprint", () => {
  if (lent) page.removeAttribute("data-flat");
  if (at !== null) scrollTo({ top: at, behavior: "instant" });
  lent = false;
  at = null;
});
