import { useEffect, useRef } from "react";
import { fetchShow, onlyFacts, onLand } from "@/facts/view";
import { isStill, onMotionChange } from "@/motion/motion";
import { getSide, onSide } from "@/translator/store";
import type { Project } from "./bridge-scene";
import { arrange, getStage, pointAt, stage, tags, tell } from "./stage";
import { keepPlace, readableAt, readStory, setReading } from "./story";

declare global {
  /** Set by index.html: the media query for a window too low for words beside a model. Its text, not its
   *  answer, because Safari still gives a kept query's old answer while the window changes size. */
  var tooLow: string | undefined;
}
/** The plain layout: words only, for whoever has no 3D, very large text or a very low window. */
const plain = () => document.documentElement.hasAttribute("data-flat");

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
    const foot = Math.max(el.offsetHeight + 4, y - box.top); // never over the words above its place
    el.style.transform = `translate(-50%, -100%) translate(${(left - box.left).toFixed(1)}px, ${foot.toFixed(1)}px)`;
  }
}

const whenIdle = (f: () => void) => (typeof requestIdleCallback === "function" ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 600));

/** The one 3D stage behind the whole page. Three.js is fetched after the words are on screen. */
export function BridgeCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const main = document.querySelector("main")!;
    let dead = false;
    let paper = false; // laid out to be printed, so nothing on the screen may go by it
    let off: (() => void)[] = [];

    const look = () => {
      if (paper) return;
      if (onlyFacts()) {
        stage.scene?.setVisible(false);
        el.style.visibility = "hidden";
        return;
      }
      load();
      // Neither changes when the reader zooms in with two fingers or the browser hides its bars.
      keepPlace(`${document.documentElement.clientWidth} ${light.current!.offsetHeight} ${plain()}`);
      const now = readStory();
      setReading(now);
      if (now.stand !== getStage().stand) arrange({ stand: now.stand });
      if (now.joined !== getStage().joined) tell({ joined: now.joined });
      if (!plain()) stage.scene?.setView(now);
      const seen = !plain() && (now.seen || !!stage.scene?.helps());
      stage.scene?.setVisible(!document.hidden && seen);
      el.style.visibility = seen ? "" : "hidden"; // asleep, so its last picture must not stay behind the text
    };
    let wide = document.documentElement.clientWidth;
    let turned = -Infinity;
    const resized = () => {
      const page = document.documentElement;
      if (page.clientWidth !== wide) turned = performance.now();
      wide = page.clientWidth;
      // Plain for as long as the window is that low, unless it is plain for good. The keyboard of a phone does not count.
      if (!paper && plain() === page.hasAttribute("data-low") && !document.activeElement?.matches("input, textarea")) {
        const low = !!globalThis.tooLow && matchMedia(globalThis.tooLow).matches;
        // Scrolling folds the bars of a phone away, which gives it height but no width. That must not swap the page under
        // the reader, so there only turning it brings the model back. A turn may come in two steps, the width first.
        if (low || matchMedia("(pointer: fine)").matches || performance.now() - turned < 1500)
          for (const mark of ["data-low", "data-flat"]) page.toggleAttribute(mark, low);
      }
      look();
    };
    const print = (e: Event) => {
      paper = e.type === "beforeprint";
      look();
    };
    // The Tab key reaches words that have not arrived yet or are already on their way out, so the page goes to them.
    const reach = (e: FocusEvent) => {
      const at = e.target as Element;
      if (at.matches(":focus-visible")) requestAnimationFrame(() => at.isConnected && scrollTo(0, readableAt(at)));
    };
    const sizes = new ResizeObserver(look);
    sizes.observe(main);
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", resized);
    addEventListener("beforeprint", print);
    addEventListener("afterprint", print);
    main.addEventListener("focusin", reach);
    document.addEventListener("visibilitychange", look);

    let loading: Promise<void> | null = null;
    /** Whoever comes for the facts alone never has to fetch the 3D, and neither does whoever has the plain layout. */
    const load = () => plain() ? Promise.resolve() : (loading ??= import("./bridge-scene")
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
        whenIdle(() => fetchShow().then(({ wake }) => wake(), () => {})); // the small hole in the header comes alive last
        off = [onSide((v) => scene.setSide(v)), onMotionChange(() => scene.setStill(isStill())), () => scene.dispose()];
      })
      .catch(() => document.documentElement.setAttribute("data-flat", "")));
    stage.load = load;
    if (!onlyFacts()) load();
    const unland = onLand(look);

    return () => {
      dead = true;
      unland();
      sizes.disconnect();
      removeEventListener("scroll", look);
      removeEventListener("resize", resized);
      removeEventListener("beforeprint", print);
      removeEventListener("afterprint", print);
      main.removeEventListener("focusin", reach);
      document.removeEventListener("visibilitychange", look);
      off.forEach((f) => f());
      stage.scene = null;
    };
  }, []);

  return (
    <>
      <div ref={light} className="light" aria-hidden="true" />
      <canvas ref={canvas} className="scene" aria-hidden="true" />
    </>
  );
}
