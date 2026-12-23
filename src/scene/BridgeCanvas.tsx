import { useEffect, useRef } from "react";
import { isStill, onMotionChange } from "@/motion/motion";
import { getSide, onSide } from "@/translator/store";
import type { Project } from "./bridge-scene";
import { arrange, getStage, pointAt, stage, tags, tell } from "./stage";
import { readStory, setReading } from "./story";

/** Keeps labels beside the part of the model they name. */
function moveTags(step: number, project: Project) {
  for (const { el, step: at, p } of tags) {
    // Halfway round the model the label is out of sight, so it can change corners unseen.
    const near = Math.max(0, 1 - Math.abs(step - at) * 4) * Math.min(1, Math.abs(getSide() - 0.5) * 2.5);
    el.style.opacity = near.toFixed(2);
    if (near === 0) continue;
    const box = el.offsetParent!.getBoundingClientRect();
    const [x, y] = project(p[getSide() > 0.5 ? 1 : 0]);
    const w = el.offsetWidth / 2 + 8;
    const left = Math.min(innerWidth - w, Math.max(w, x));
    el.style.transform = `translate(-50%, -100%) translate(${(left - box.left).toFixed(1)}px, ${(y - box.top).toFixed(1)}px)`;
  }
}

/** The one 3D stage behind the whole page. Three.js is fetched after the words are on screen. */
export function BridgeCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const main = document.querySelector("main")!;
    let dead = false;
    let off: (() => void)[] = [];

    const look = () => {
      const now = readStory();
      setReading(now.chapter);
      if (now.stand !== getStage().stand) arrange({ stand: now.stand });
      if (now.joined !== getStage().joined) tell({ joined: now.joined });
      stage.scene?.setView(now);
      stage.scene?.setVisible(!document.hidden && now.seen);
      el.style.visibility = now.seen ? "" : "hidden"; // asleep, so its last picture must not stay behind the text
    };
    const sizes = new ResizeObserver(look);
    sizes.observe(main);
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    document.addEventListener("visibilitychange", look);

    // index.html may already have asked for the plain layout, for very large text
    const plain = document.documentElement.hasAttribute("data-flat");
    (plain ? Promise.reject(new Error("plain layout")) : import("./bridge-scene"))
      .then(({ createBridgeScene }) => {
        if (dead) return;
        const scene = createBridgeScene(el, {
          side: getSide(),
          still: isStill(),
          view: readStory(),
          onPlaced: (bridge) => tell(bridge === "last" ? { ended: true } : { placed: true }),
          onPoint: pointAt,
          onDraw: moveTags,
          onReady: () => el.setAttribute("data-ready", ""),
        });
        stage.scene = scene;
        const { piles, stand, step, index } = getStage(); // chosen before the model had loaded
        scene.arrange({ piles, stand });
        if (index >= 0) scene.point(step, index);
        look();
        off = [onSide((v) => scene.setSide(v)), onMotionChange(() => scene.setStill(isStill())), () => scene.dispose()];
      })
      .catch(() => document.documentElement.setAttribute("data-flat", ""));

    return () => {
      dead = true;
      sizes.disconnect();
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
      document.removeEventListener("visibilitychange", look);
      off.forEach((f) => f());
      stage.scene = null;
    };
  }, []);

  return (
    <>
      <div className="light" aria-hidden="true" />
      <canvas ref={canvas} className="scene" aria-hidden="true" />
    </>
  );
}
