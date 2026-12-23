import { useEffect, useRef } from "react";
import { isStill } from "@/motion/motion";

/** Ishan's name, written once. Drawn by Tegaki as an SVG; the readable name is in the header. */
export function Signature() {
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let dead = false;
    import("@/generated/signature.svg?raw").then(({ default: svg }) => {
      const el = box.current;
      if (dead || !el) return;
      el.innerHTML = svg;
      const drawing = el.querySelector("svg");
      drawing?.removeAttribute("width");
      drawing?.removeAttribute("height");
      if (isStill()) {
        drawing?.setCurrentTime(60);
        drawing?.pauseAnimations();
      }
    });
    return () => {
      dead = true;
    };
  }, []);

  return <span ref={box} className="signature" aria-hidden="true" />;
}
