import { isStill, onMotionChange } from "@/motion/motion";
import { CALM, createHole, type Hole } from "./hole";

/**
 * The hole while nothing falls into it. The page starts with a still picture of it. Once the 3D stands, the same picture
 * comes alive: it turns slowly while the opening is in view, faster when it is pointed at, and stands still next to text.
 */
const home = () => document.querySelector<HTMLElement>(".hole__disc")!;
let hole: Hole | null = null;
let raf = 0;
let last = 0;
let speed = 0;
let power = CALM;
let opening = false;
let pointed = false;
let lent = false;
let broken = false;

function get(): Hole {
  if (broken) throw new Error("no hole");
  if (hole) return hole;
  const made = createHole();
  // a browser may take the canvas away
  made.canvas.addEventListener("webglcontextlost", () => hole === made && drop());
  return (hole = made);
}
/** Then the still picture is there again. */
function drop() {
  hole?.canvas.remove();
  delete home()?.dataset.live;
  hole = null;
}
function paint() {
  try {
    hole!.idle(speed, power);
    home().dataset.live = "";
  } catch (e) {
    // a graphics chip that cannot do this
    console.warn(e);
    broken = true;
    drop();
  }
}
const wanted = () => (isStill() ? 0 : pointed ? 3.4 : opening ? 0.55 : 0);
const light = () => (pointed ? 2.2 : CALM);

function tick(now: number) {
  raf = 0;
  if (lent || !hole) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  speed += (wanted() - speed) * Math.min(1, dt * 5);
  power += (light() - power) * Math.min(1, dt * 7);
  paint();
  if (wanted() > 0 || speed > 0.02 || Math.abs(power - light()) > 0.01) raf = requestAnimationFrame(tick);
}
function turn() {
  if (raf || lent || (isStill() && !hole)) return;
  if (!hole || !hole.canvas.isConnected) {
    try {
      get().settle(home());
    } catch {
      return; // no WebGL: the still picture stays
    }
  }
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

let awake = false;
/** From now on it lives. */
export function wake() {
  if (awake) return;
  awake = true;
  new IntersectionObserver(([e]) => ((opening = e.isIntersecting), turn())).observe(document.querySelector(".opening")!);
  onMotionChange(turn);
}
/** Before the press, so that the press itself has less to do: when it is pointed at, or a finger comes down on it. */
export function ready() {
  if (isStill() || lent) return;
  try {
    get().warm();
  } catch {
    // no WebGL: there will be no show
  }
}
export function point(on: boolean) {
  if (on) ready();
  if (pointed === on) return;
  pointed = on;
  turn();
}

/** For the show. */
export function borrow(): Hole {
  const h = get();
  lent = true;
  return h;
}
export function giveBack() {
  lent = false;
  speed = 0.55;
  if (!hole) return;
  hole.settle(home());
  paint();
  if (hole) turn();
}
