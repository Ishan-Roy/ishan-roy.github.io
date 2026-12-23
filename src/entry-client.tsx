import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/index.css";
import { App } from "./App";
import { startReading } from "./translator/store";

const root = document.getElementById("root")!;
if (root.firstElementChild) hydrateRoot(root, <App />);
else createRoot(root).render(<App />);
// The page is drawn for Business first; anyone who asked for IT is moved over once React has taken hold.
requestAnimationFrame(startReading);
