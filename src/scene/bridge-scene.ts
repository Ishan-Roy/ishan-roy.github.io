import {
  AmbientLight,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fit as funnel, sink, smooth, type Mouth } from "@/facts/flow";
import { alikeCentre, alikeOf, AT, bridge, COUNT, COUNTS, domainCentre, domainOf, KEYSTONE, KEYSTONE_SLOT, KEYSTONE_WAIT, lateOrders, letterOf, path, pileOf, placeCentre, placeOf, PLACES, PRODUCTS, records, rng, round, STEPS, story, tones, type Spot, type StepName } from "./layouts";
import { createGiant } from "./giant";
import type { Paste, Pose } from "./grip";
import { createMark } from "./mark";
import { createPeople } from "./people";

const STEP = 1 / 120;
const GRAVITY = -26;
const REACH = 2.6;
const FAR = 46; // how far the camera stands from the model: nearer means stronger perspective
const ARRIVE = 3; // seconds the camera takes to settle after loading
const LONELY = 9; // seconds before the last block goes in by itself, if nobody places it

/** Part of the window, in pixels, that the model should fill. */
export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface View {
  /** Where the page is in the story: see AT in layouts.ts. Anything between two whole numbers is on the way. */
  step: number;
  scrollY: number;
  /** The place on the page for the step behind us and for the one ahead. null: the opening's own framing behind the words. */
  from: Frame | null;
  to: Frame | null;
  /** The place behind us has left the window, so the model already stands in the next one. */
  gone: boolean;
  /** a phone, or a tablet held upright */
  narrow: boolean;
}
export type Project = (p: readonly number[]) => [number, number];

export interface BridgeScene {
  setSide(v: number): void;
  setStill(still: boolean): void;
  setVisible(visible: boolean): void;
  placeKeystone(): void;
  setView(view: View): void;
  point(step: StepName, index: number): void;
  arrange(choice: { piles?: number; stand?: number }): void;
  /** What the giant at the search is doing, and what he has squeezed out of it. null: nothing. */
  giant(pose: Pose | null, paste?: Paste | null): void;
  /** Someone is about to press the search: draws him once without showing him, so that his first step is as smooth. */
  expect(): void;
  /** whether he can be seen, so that the picture has to stay on */
  helps(): boolean;
  /** Bends everything towards the hole: 0 not at all, 1 all of it is in. The model itself carries on as it was. */
  pull(p: number, mouth: Mouth | null): void;
  /** Throws every block out of the hole, glowing, to land where it belongs. */
  erupt(mouth: Mouth): void;
  dispose(): void;
}

export interface Options {
  side: number;
  still: boolean;
  view: View;
  onPlaced(bridge: "first" | "last"): void;
  onPoint(step: StepName, index: number): void;
  onDraw(step: number, project: Project): void;
  onReady(): void;
}

const NAMES = Object.keys(AT) as StepName[];
/** How high the camera stands over each arrangement: low for things that rise, high for things that lie flat. */
const LIFT: Record<StepName, number> = {
  bridge: 0.615, skyline: 0.36, words: 0.3, one: 0.745, two: 0.745, seven: 0.745, pairs: 0.76, shared: 0.7, scatter: 0.92, alike: 0.8,
  orders: 0.98, sorted: 0.9, round: 0.7, shelf: 0.42, banks: 0.56, path: 0.72, end: 0.615,
};
/** Steps in which blocks shy away from the pointer. */
const LOOSE = new Set<number>([AT.bridge, AT.skyline, AT.banks, AT.end]);
/** How far a group rises when it is pointed at. */
const RAISE: Partial<Record<StepName, number>> = { seven: 3, alike: 2.4, sorted: 1.4, round: 2.6, words: 0.9, path: 1.6 };

export function createBridgeScene(canvas: HTMLCanvasElement, opts: Options): BridgeScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 220);
  const sun = new DirectionalLight(0xffffff, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.04;
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -20;
  sc.right = sc.top = 20;
  sc.far = 90;
  const sky = new HemisphereLight(0xffffff, 0xffffff, 1.25);
  const soft = new AmbientLight(0xffffff, 0.5);
  scene.add(sun, sun.target, soft, sky);
  // Clear morning over blue, late sun over coffee. [business, IT]
  const SUN = [new Color("#eef4ff"), new Color("#ffeedb")];
  const ABOVE = [new Color("#b9d0ff"), new Color("#d3e0ff")];
  const BELOW = [new Color("#2c55cf"), new Color("#c08a58")];

  const ground = new Mesh(new PlaneGeometry(240, 240), new ShadowMaterial({ opacity: 0.26 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const SHADE = [new Color("#020a33"), new Color("#2e1608")];

  // ---- the blocks ---------------------------------------------------------
  const blocks = bridge();
  let view = opts.view;
  let steps = story(blocks, view.narrow);
  const choice = { piles: COUNTS[0] as number, stand: 0 };
  /** Which group each block belongs to, and where the groups stand, for pointing at them. */
  interface Group {
    of: number[];
    at: [number, number][];
    r: number;
  }
  const alike: Group = { of: alikeOf(blocks), at: Array.from({ length: 5 }, (_, k) => alikeCentre(k)), r: 5 };
  const groups: Partial<Record<StepName, Group>> = {
    words: { of: letterOf, at: [], r: 0 },
    path: { of: placeOf, at: Array.from({ length: PLACES }, (_, k) => placeCentre(k)), r: 3 },
    seven: { of: domainOf(blocks), at: Array.from({ length: 7 }, (_, k) => domainCentre(k)), r: 3.4 },
    scatter: alike,
    alike,
    sorted: { of: lateOrders(blocks).map(Number), at: [[-3.6, 0], [9.8, 0]], r: 7 },
  };
  /** What the camera has to keep in view. Rings keep one size, so changing how many stand in them never moves the camera. */
  const ring = Array.from({ length: 24 }, (_, i): [number, number, number] => [Math.sin(i * 0.5236) * 9.6, i < 12 ? 0.5 : 4.4, Math.cos(i * 0.5236) * 9.6]);
  let hulls: (readonly (readonly number[])[])[] = [];
  let spread: number[] = []; // how far from the middle each arrangement reaches
  function measure() {
    const [pairs, shared] = records(blocks, PRODUCTS);
    steps[AT.pairs] = pairs;
    steps[AT.shared] = shared;
    steps[AT.round] = round(blocks, choice.piles);
    steps[AT.path] = path(blocks, choice.stand);
    groups.round = {
      of: pileOf(blocks, choice.piles),
      at: Array.from({ length: choice.piles }, (_, k) => [Math.sin(((k + 0.5) / choice.piles) * Math.PI * 2) * 8.4, Math.cos(((k + 0.5) / choice.piles) * Math.PI * 2) * 8.4]),
      r: 3,
    };
    hulls = steps.map((spots, k) => (k === AT.pairs || k === AT.shared || k === AT.round ? ring : spots.map((q) => q.p)));
    spread = hulls.map((points) => Math.max(...points.map((q) => Math.hypot(q[0], q[2]))));
  }
  measure();
  const geometry = new RoundedBoxGeometry(1, 1, 1, 3, 0.085);
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.72, metalness: 0 }), COUNT);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const mark = createMark(mesh.material, geometry, KEYSTONE);
  const people = createPeople(geometry, opts.still);
  scene.add(people.mesh);
  const giant = createGiant(geometry, { sun, sky, soft, shade: ground.material });
  let helper: Pose | null = null;
  let paste: Paste | null = null;
  let expected = false;

  const rand = rng(31);
  const tint = new Color();
  const own = tones(blocks).map((hex) => new Color(hex));
  own.forEach((c, i) => mesh.setColorAt(i, c));

  const pos = new Float32Array(COUNT * 3);
  const vel = new Float32Array(COUNT * 3);
  const rot = new Float32Array(COUNT * 3);
  const spin = new Float32Array(COUNT * 3);
  const goal = new Float32Array(COUNT * 3);
  const goalR = new Float32Array(COUNT * 3);
  const free = new Float32Array(COUNT); // seconds left in free flight
  const wait = new Float32Array(COUNT); // seconds until an arch block is laid

  let placed = false; // the last block of the bridge in the opening
  let ended = false; // and of the one at the end of the page
  let still = opts.still;
  let visible = true;
  let time = 0;
  let born = performance.now(); // by the clock, so a slow computer doesn't get a slow arrival
  const pointed = { step: "seven" as StepName, index: -1 };
  const near = () => Math.min(STEPS - 1, Math.max(0, Math.round(view.step))); // the step we are closest to
  const settled = () => Math.abs(view.step - near()) < 0.4;
  const atBridge = () => (near() === AT.bridge || near() === AT.end) && Math.abs(view.step - near()) < 0.3;
  const complete = () => (near() === AT.end ? ended : placed);
  /** A finished bridge is signed: the name writes itself along the top of the last block. */
  const finished = () => complete() && (near() === AT.bridge || near() === AT.end);
  const SIGNED = 1.2;
  const READ = 1.4; // and there is a moment to read it before anyone steps on it
  const lag = Float32Array.from(blocks, () => rand()); // each block sets off a little earlier or later
  const size = new Float32Array(COUNT * 3);
  const ease = (x: number) => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x);

  const archHome = (i: number): [number, number, number] => {
    // Before it is laid, a stone lies on the ground beside its own bank.
    const b = blocks[i];
    const bank = b.t < 0.5 ? 1 : -1;
    const n = i % 39;
    return [4.7 + (n % 5) * 1.12, 0.5 + Math.floor(n / 20) * 1, bank * (5.2 + (Math.floor(n / 5) % 4) * 1.15)];
  };

  blocks.forEach((b, i) => {
    const start = b.kind === "arch" && !still ? archHome(i) : b.kind === "keystone" ? KEYSTONE_WAIT : b.p;
    pos.set(start, i * 3);
    rot.set(b.kind === "arch" && !still ? [0, rand() * 0.6 - 0.3, 0] : b.r, i * 3);
    if (b.kind === "arch" && !still) wait[i] = 0.35 + b.order * 0.036;
  });

  // ---- pointer ------------------------------------------------------------
  const ray = new Raycaster();
  const ndc = new Vector2(9, 9);
  const floor = new Plane(new Vector3(0, 1, 0), -1.4);
  const dragPlane = new Plane();
  const hover = new Vector3(0, -99, 0);
  const grip = new Vector3();
  const offset = new Vector3();
  const lastGrip = new Vector3();
  const throwV = new Vector3();
  const tmp = new Vector3();
  let hovering = false;
  let held = -1;
  let pressAt = 0;
  let turning = false;
  const turn = { x: 0, y: 0, yaw: 0, pitch: 0, fromYaw: 0, fromPitch: 0 }; // dragged by hand
  const look = { x: 0, y: 0 }; // where the pointer is, -1 to 1
  const eye = { yaw: 0, pitch: 0 }; // where the camera actually is, always catching up
  let moved = 0;

  const aim = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
  };
  const hit = () => {
    mesh.computeBoundingSphere();
    return ray.intersectObject(mesh, false)[0];
  };

  const onMove = (e: PointerEvent) => {
    aim(e);
    if (held >= 0) {
      if (ray.ray.intersectPlane(dragPlane, tmp)) {
        tmp.add(offset);
        tmp.y = Math.max(0.5, tmp.y);
        moved += tmp.distanceTo(grip);
        grip.copy(tmp);
      }
    } else if (turning) {
      // It gets heavier the further it is turned, so the model never swings right over the words.
      const pull = turn.fromYaw - (e.clientX - turn.x) * 0.005;
      turn.yaw = 0.6 * Math.tanh(pull / 0.6);
      turn.pitch = turn.fromPitch + (e.pointerType === "mouse" ? (e.clientY - turn.y) * 0.004 : 0);
    } else if (e.pointerType === "mouse") {
      look.x = (e.clientX / innerWidth) * 2 - 1;
      look.y = (e.clientY / innerHeight) * 2 - 1;
      const h = hit();
      canvas.style.cursor = "grab";
      hovering = LOOSE.has(near()) && settled() && !!ray.ray.intersectPlane(floor, hover);
      if (hovering && !still && atBridge()) people.cheer(hover, 1.1);
      pick(h?.instanceId);
    }
    wake();
  };
  /** Points at the group under the pointer. Where groups lift or move when chosen, it is their resting place that counts. */
  function pick(block: number | undefined) {
    const name = NAMES[near()];
    const group = groups[name];
    let to = -1;
    if (group && settled() && ray.ray.intersectPlane(floor, tmp)) {
      const away = group.at.map(([x, z]) => Math.hypot(tmp.x - x, tmp.z - z));
      if (name === "scatter") to = Math.hypot(tmp.x, tmp.z) < 15 ? away.indexOf(Math.min(...away)) : -1;
      else if (block !== undefined) to = group.of[block];
      else if (pointed.step === name && pointed.index >= 0 && away[pointed.index] < group.r) to = pointed.index;
    }
    if (to !== pointed.index || (to >= 0 && name !== pointed.step)) opts.onPoint(name, to);
  }
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return; // a lifted finger leaves too, but what it tapped stays chosen
    hovering = false;
    look.x = look.y = 0;
    if (pointed.index >= 0) opts.onPoint(pointed.step, -1);
    wake();
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    aim(e);
    const h = hit();
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    if (h?.instanceId === undefined) {
      if (e.pointerType === "touch" && pointed.index >= 0) opts.onPoint(pointed.step, -1);
      // Nothing under the pointer: take hold of the world itself and look round it.
      turning = true;
      Object.assign(turn, { x: e.clientX, y: e.clientY, fromYaw: turn.yaw, fromPitch: turn.pitch });
      wake();
      return;
    }
    held = h.instanceId;
    hovering = false;
    pressAt = performance.now();
    moved = 0;
    dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), h.point);
    grip.fromArray(pos, held * 3);
    offset.copy(grip).sub(h.point);
    lastGrip.copy(grip);
    throwV.set(0, 0, 0);
    free[held] = wait[held] = 0;
    wake();
  };
  const onUp = (e: PointerEvent) => {
    turning = false;
    wake();
    if (held < 0) return;
    const i = held;
    held = -1;
    canvas.style.cursor = "";
    const tapped = moved < 0.25 && performance.now() - pressAt < 350;
    if (i === KEYSTONE && !complete() && atBridge() && (tapped || grip.distanceTo(tmp.fromArray(KEYSTONE_SLOT)) < 2.4)) place();
    else if (tapped && e.pointerType === "touch" && groups[NAMES[near()]] && settled()) {
      // A finger cannot hover, so a tap chooses the group, and a second tap lets it go.
      const before = pointed.step === NAMES[near()] ? pointed.index : -1;
      pick(i);
      if (before >= 0 && before === pointed.index) opts.onPoint(pointed.step, -1);
    } else if (tapped) burst(grip);
    else {
      free[i] = 1.5;
      for (let k = 0; k < 3; k++) {
        vel[i * 3 + k] = Math.max(-26, Math.min(26, throwV.getComponent(k)));
        spin[i * 3 + k] = (rand() - 0.5) * throwV.length() * 0.9;
      }
    }
    wake();
  };
  /** The browser took the finger over to scroll: let go, without tapping or throwing. */
  const onCancel = () => {
    held = -1;
    turning = false;
    wake();
  };
  // The page always scrolls up and down (touch-action: pan-y); a sideways drag throws a block.
  // Only the last block follows the finger every way.
  const onTouch = (e: TouchEvent) => {
    aim(e.touches[0]);
    if (atBridge() && !complete() && hit()?.instanceId === KEYSTONE) e.preventDefault();
  };

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("touchstart", onTouch, { passive: false });

  /** A tap knocks the neighbours loose, nearest hardest. */
  function burst(at: Vector3) {
    if (still) return;
    if (atBridge()) people.cheer(at, 3.4);
    for (let i = 0; i < COUNT; i++) {
      if (i === KEYSTONE && atBridge() && !complete()) continue;
      const dx = pos[i * 3] - at.x, dy = pos[i * 3 + 1] - at.y, dz = pos[i * 3 + 2] - at.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > 3.4) continue;
      const f = (1 - d / 3.4) * 13;
      const n = d || 1;
      vel[i * 3] += (dx / n) * f;
      vel[i * 3 + 1] += f * 0.85;
      vel[i * 3 + 2] += (dz / n) * f;
      for (let k = 0; k < 3; k++) spin[i * 3 + k] += (rand() - 0.5) * f * 1.2;
      free[i] = 0.35 + (1 - d / 3.4) * 0.5;
    }
  }

  function place() {
    if (complete()) return;
    if (near() === AT.end) ended = true;
    else placed = true;
    opts.onPlaced(near() === AT.end ? "last" : "first");
    if (still) {
      pos.set(KEYSTONE_SLOT, KEYSTONE * 3);
      rot.fill(0, KEYSTONE * 3, COUNT * 3);
    } else {
      vel[KEYSTONE * 3 + 1] = -9;
      mark.uSigned.value = -0.6; // once it lies still
      people.cheer();
      people.meet();
      // The bridge takes the weight: a wave runs from the middle to both banks.
      blocks.forEach((b, i) => {
        if (i === KEYSTONE) return;
        wave[i] = 0.16 + Math.abs(b.p[2]) * 0.042;
      });
    }
    wake();
  }
  const wave = new Float32Array(COUNT);

  // ---- into the hole and out of it ------------------------------------------
  const pulled = { p: 0, mouth: null as Mouth | null };
  /** seconds since each block left the volcano; below 0 it is still inside */
  const age = new Float32Array(COUNT).fill(99);
  let erupting = 0; // seconds left until the last of them has cooled down
  const HOT = [new Color(4.4, 2.5, 0.7), new Color(2.6, 0.62, 0.06), new Color(0.2, 0.045, 0.02)];
  const GLOW = 1.5; // seconds until a block has its own colour back
  const out = new Vector3();
  const forward = new Vector3();
  const along = new Vector3();
  const twist = new Quaternion();
  let burning = false;

  /** Moves what has just been written towards the hole, in the window's own pixels, so it keeps pace with the page. */
  function suck(target: InstancedMesh, block: boolean) {
    const { p, mouth } = pulled;
    if (!mouth || p <= 0) {
      if (!block || !burning) return;
      burning = false;
      own.forEach((c, i) => mesh.setColorAt(i, c));
      mesh.instanceColor!.needsUpdate = true;
      return;
    }
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const a = target.instanceMatrix.array as Float32Array;
    const [px, py] = [camera.projectionMatrix.elements[0], camera.projectionMatrix.elements[5]];
    camera.getWorldDirection(forward);
    for (let i = 0; i < target.count; i++) {
      const j = i * 16;
      const [x, y] = project([a[j + 12], a[j + 13], a[j + 14]]);
      p3.set(a[j + 12], a[j + 13], a[j + 14]); // project() borrows it
      // blocks set off a touch earlier or later than the page under them, or they would look printed on it
      const to = sink(x - mouth.x, y - mouth.y, mouth, block ? p * (0.94 + lag[i] * 0.16) : p);
      if (!to || x < -60 || x > innerWidth + 60 || y > innerHeight + 60) { // it is in, or was never in the window
        a.fill(0, j, j + 11);
        continue;
      }
      const depth = -out.copy(p3).applyMatrix4(camera.matrixWorldInverse).z;
      const s = funnel(to.r, to.r0, (px * w) / depth / 3) * smooth(mouth.rim * 0.35, mouth.rim * 0.95, to.r) * (1 - 0.35 * to.torn);
      p3.addScaledVector(out.setFromMatrixColumn(camera.matrixWorld, 0), (((mouth.x + to.x - x) * 2) / w) * (depth / px));
      p3.addScaledVector(out.setFromMatrixColumn(camera.matrixWorld, 1), (((y - mouth.y - to.y) * 2) / h) * (depth / py));
      twist.setFromAxisAngle(forward, to.turn * (1 + (block ? lag[i] : 0)));
      // the end that is closest is pulled hardest, so it gets longer, and in the end it glows
      along.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(Math.cos(to.way)).addScaledVector(out.setFromMatrixColumn(camera.matrixWorld, 1), -Math.sin(to.way));
      for (let c = 0; c < 12; c += 4) {
        out.fromArray(a, j + c).applyQuaternion(twist).multiplyScalar(s);
        out.addScaledVector(along, out.dot(along) * to.torn * 2.4).toArray(a, j + c);
      }
      p3.toArray(a, j + 12);
      if (!block) continue;
      const heat = smooth(0.42, 1, to.torn);
      if (i === KEYSTONE) mark.uHeat.value = Math.max(mark.uHeat.value, heat);
      if (erupting > 0) mesh.getColorAt(i, tint);
      else tint.copy(own[i]);
      mesh.setColorAt(i, tint.lerp(HOT[2], smooth(0, 0.35, heat)).lerp(HOT[1], smooth(0.3, 0.8, heat) * 0.8).lerp(HOT[0], smooth(0.7, 1, heat) * 0.6));
    }
    target.instanceMatrix.needsUpdate = true;
    if (block) (burning = true), (mesh.instanceColor!.needsUpdate = true);
  }

  function erupt(mouth: Mouth) {
    settle();
    born = -Infinity; // no arrival of its own
    pulled.p = 0;
    pulled.mouth = null;
    if (still) return;
    if (dirty) frame();
    ndc.set((mouth.x / canvas.clientWidth) * 2 - 1, 1 - (mouth.y / canvas.clientHeight) * 2);
    ray.setFromCamera(ndc, camera);
    ndc.set(9, 9);
    const from = ray.ray.at(FAR * 0.82, new Vector3());
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      const flight = 0.95 + rand() * 0.5;
      age[i] = -(rand() ** 1.4) * 0.75;
      free[i] = flight;
      from.toArray(pos, j);
      // Thrown so that it comes down where it belongs.
      for (let k = 0; k < 3; k++) {
        vel[j + k] = (goal[j + k] - pos[j + k]) / flight - (k === 1 ? 0.5 * GRAVITY * flight : 0);
        spin[j + k] = (rand() - 0.5) * 16;
      }
    }
    erupting = GLOW + 0.8;
    wake();
  }
  /** Yellow hot, then orange, then a dark crust, then a block again. */
  function cool() {
    if (erupting <= 0) return;
    for (let i = 0; i < COUNT; i++) {
      const t = Math.min(1, Math.max(0, (age[i] / GLOW) * (1.25 - lag[i] * 0.25) + (age[i] > 0 ? lag[i] * 0.12 : 0)));
      tint.copy(HOT[0]).lerp(HOT[1], ease(t * 4)).lerp(HOT[2], ease(t * 2.4 - 0.5)).lerp(own[i], ease(t * 2 - 1));
      mesh.setColorAt(i, tint);
      if (i === KEYSTONE) mark.uHeat.value = 1 - ease(t * 2 - 1);
    }
    mesh.instanceColor!.needsUpdate = true;
  }

  // ---- simulation ---------------------------------------------------------
  const here = new Float32Array(9);
  const there = new Float32Array(9);
  /** Where block i belongs in step k: position, turn, size. */
  function spot(k: number, i: number, out: Float32Array) {
    const q: Spot = steps[k][i];
    out.set(q.p, 0);
    out.set(q.r ?? [0, 0, 0], 3);
    out.set(q.s, 6);
    if (k !== AT.bridge && k !== AT.end) return;
    if (i === KEYSTONE) {
      if (k === AT.end ? ended : placed) out.set(KEYSTONE_SLOT, 0);
      else if (!still) {
        out[1] += Math.sin(time * 1.5) * 0.18;
        out[4] = Math.sin(time * 0.75) * 0.16;
      }
    } else if (k === AT.bridge && wait[i] > 0) {
      out.set(archHome(i), 0);
      out.fill(0, 3, 6);
    }
  }
  function setGoals() {
    // Reduced motion: no travelling, just the nearest finished state.
    const step = still ? near() : view.step;
    const k = Math.min(STEPS - 2, Math.floor(step)); // which change is under way
    const on = pointed.index >= 0 && Math.abs(step - AT[pointed.step]) < 0.4 ? groups[pointed.step] : undefined;
    const up = RAISE[pointed.step] ?? 0;
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      spot(k, i, here);
      if (step > k) {
        const f = ease((step - k) * 1.45 - lag[i] * 0.45);
        spot(k + 1, i, there);
        for (let n = 0; n < 9; n++) here[n] += (there[n] - here[n]) * f;
        here[1] += Math.sin(f * Math.PI) * (k === AT.bridge ? 1.6 : 0.9);
      }
      if (on && on.of[i] === pointed.index) {
        if (pointed.step === "scatter") spot(AT.alike, i, here);
        else here[1] += up;
      } else if (on && i === KEYSTONE && pointed.step === "path" && pointed.index === choice.stand) here[1] += up; // it rides along
      let [x, y, z, rx, , rz] = here;
      if (hovering && !still && (i !== KEYSTONE || !atBridge() || complete()) && wait[i] <= 0) {
        const dx = x - hover.x, dz = z - hover.z;
        const d = Math.hypot(dx, dz);
        if (d < REACH) {
          const f = (1 - d / REACH) ** 2;
          const n = d || 1;
          x += (dx / n) * f * 0.75;
          z += (dz / n) * f * 0.75;
          y += f * (0.35 + y * 0.16);
          rx += (dz / n) * f * 0.35;
          rz -= (dx / n) * f * 0.35;
        }
      }
      goal[j] = x; goal[j + 1] = y; goal[j + 2] = z;
      goalR[j] = rx; goalR[j + 1] = here[4]; goalR[j + 2] = rz;
      size[j] = here[6]; size[j + 1] = here[7]; size[j + 2] = here[8];
    }
  }

  /** What changed while nobody could see it is simply done. */
  let slept = 0;
  function settle() {
    setGoals();
    pos.set(goal);
    rot.set(goalR);
    mark.uSigned.value = finished() ? READ : 0;
    [vel, spin, free, wait, wave].forEach((a) => a.fill(0));
  }

  function step(dt: number): number {
    let energy = 0;
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      if (age[i] < 9 && (age[i] += dt) < dt) {
        energy += 1;
        continue; // still in the volcano
      }
      if (wait[i] > 0 && (wait[i] -= dt) <= 0) {
        // Laid by hand: up over the bank, then down into place.
        vel[j + 1] += 11 + rand() * 3;
        for (let k = 0; k < 3; k++) spin[j + k] += (rand() - 0.5) * 5;
      }
      if (wave[i] > 0 && (wave[i] -= dt) <= 0) vel[j + 1] += 5.2;

      if (i === held) {
        for (let k = 0; k < 3; k++) {
          const v = (grip.getComponent(k) - pos[j + k]) * 26;
          vel[j + k] = v;
          pos[j + k] += v * dt;
          spin[j + k] += (goalR[j + k] - rot[j + k]) * 90 * dt - spin[j + k] * 14 * dt;
          rot[j + k] += spin[j + k] * dt;
        }
        energy += 1;
        continue;
      }
      if (free[i] > 0) {
        free[i] -= dt;
        vel[j + 1] += GRAVITY * dt;
        for (let k = 0; k < 3; k++) {
          pos[j + k] += vel[j + k] * dt;
          rot[j + k] += spin[j + k] * dt;
        }
        if (pos[j + 1] < 0.5) {
          pos[j + 1] = 0.5;
          vel[j + 1] = Math.abs(vel[j + 1]) * 0.36;
          vel[j] *= 0.8; vel[j + 2] *= 0.8;
          for (let k = 0; k < 3; k++) spin[j + k] *= 0.7;
        }
        energy += 1;
        // Coming home by the short way round.
        if (free[i] <= 0)
          for (let k = 0; k < 3; k++) rot[j + k] = Math.atan2(Math.sin(rot[j + k]), Math.cos(rot[j + k]));
        continue;
      }
      for (let k = 0; k < 3; k++) {
        const a = j + k;
        vel[a] += ((goal[a] - pos[a]) * 74 - vel[a] * 12.5) * dt;
        pos[a] += vel[a] * dt;
        spin[a] += ((goalR[a] - rot[a]) * 74 - spin[a] * 12.5) * dt;
        rot[a] += spin[a] * dt;
        energy += Math.abs(vel[a]) + Math.abs(spin[a]) + Math.abs(goal[a] - pos[a]);
      }
      if (wait[i] > 0 || wave[i] > 0) energy += 1;
    }
    return energy;
  }

  const m4 = new Matrix4();
  const q = new Quaternion();
  const e3 = new Euler(0, 0, 0, "YXZ"); // turned on the ground first, then tilted
  const p3 = new Vector3();
  const s3 = new Vector3();
  function write() {
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3;
      m4.compose(p3.fromArray(pos, j), q.setFromEuler(e3.set(rot[j], rot[j + 1], rot[j + 2])), s3.fromArray(size, j).multiplyScalar(ease(age[i] * 3 + 0.12)));
      mesh.setMatrixAt(i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mark.uBlock.value.fromArray(size, KEYSTONE * 3);
  }

  // ---- camera -------------------------------------------------------------
  let side = opts.side;
  const target = new Vector3(0, 2.4, 0);
  const axis = { x: new Vector3(), y: new Vector3(), z: new Vector3() };

  /** This point of the model stands at that point of the window, at this many blocks per pixel. */
  interface Aim {
    cx: number;
    cy: number;
    sx: number;
    sy: number;
    unit: number;
  }
  /** The shot in which this arrangement exactly fills its place on the page. */
  function fit(k: number, f: Frame | null, w: number, h: number): Aim {
    if (!f) {
      // The opening on a wide window. Leave the upper left free for the words: the model stands lower and to the right.
      const aspect = w / h;
      const width = Math.max(29, 18.2 * aspect);
      return {
        cx: -width * 0.085,
        cy: (width / aspect) * (0.1 + Math.min(0.05, Math.max(0, aspect - 1.75) * 0.14)),
        sx: w / 2,
        sy: h / 2 - view.scrollY,
        unit: width / w,
      };
    }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of hulls[k]) {
      p3.set(p[0], p[1], p[2]).sub(target);
      const close = FAR / (FAR - p3.dot(axis.z));
      const x = p3.dot(axis.x) * close, y = p3.dot(axis.y) * close;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const m = k === AT.bridge || k === AT.end ? 1.8 : 1.2; // half a block, and room for the camera to drift
    return {
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2,
      sx: f.x + f.w / 2,
      sy: f.y + f.h / 2,
      unit: Math.max((x1 - x0 + m * 2) / f.w, (y1 - y0 + m * 2) / f.h),
    };
  }
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  let swingBy = 1; // wide arrangements turn less, or their ends would sweep over the page
  function frame() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const step = still ? near() : view.step;
    const k = Math.min(STEPS - 2, Math.floor(step));
    // With reduced motion the nearest arrangement may be the one still ahead, and then it stands in its own place.
    const from = k > Math.floor(view.step) ? view.to : view.from, to = view.to;
    // When the last place has already left the window, the model simply waits in the next one.
    const f = view.gone && !still ? 1 : ease(step - k);
    const away = ease(step); // 0 at the bridge in the opening
    // A narrow place shows a bridge steeper, so it stays long.
    const tall = (n: number, box: Frame | null) =>
      n === AT.bridge || n === AT.end ? Math.min(1, Math.max(0, (1.25 - (box ? box.w / box.h : w / h)) / 0.6)) : 0;
    const steep = mix(tall(k, from), tall(k + 1, to), f);
    // Walk half a circle round the model: same view, other bank in front.
    const base = Math.PI / 4 - steep * 0.42 + side * Math.PI;
    const baseLift = mix(LIFT[NAMES[k]], LIFT[NAMES[k + 1]], f) + steep * 0.06;
    const reach = mix(spread[k], spread[k + 1], ease(step - k));
    swingBy = Math.min(1, 12 / reach);

    const aimAt = (a: number, lift: number) => {
      axis.z.set(Math.sin(a) * Math.cos(lift), Math.sin(lift), Math.cos(a) * Math.cos(lift));
      axis.x.set(Math.cos(a), 0, -Math.sin(a));
      axis.y.crossVectors(axis.z, axis.x);
    };
    aimAt(base, baseLift); // frame it as if looking straight on, so looking round never changes the zoom

    const a = f < 1 ? fit(k, from, w, h) : fit(k + 1, to, w, h);
    const b = f > 0 ? fit(k + 1, to, w, h) : a;
    const unit = a.unit * (b.unit / a.unit) ** f;
    const shot = {
      x: mix(a.cx, b.cx, f) - (mix(a.sx, b.sx, f) - w / 2) * unit,
      y: mix(a.cy, b.cy, f) + (mix(a.sy, b.sy, f) - h / 2) * unit,
      unit,
    };

    // On arrival the camera comes in from the side and settles. Scrolling away cuts it short.
    const far = still ? 0 : (1 - Math.min(1, (performance.now() - born) / 1000 / ARRIVE)) ** 4 * (1 - away);
    shot.unit *= 1 - far * 0.12;
    aimAt(base + eye.yaw - far * 0.32, Math.min(1.35, Math.max(0.16, baseLift + eye.pitch - far * 0.16)));
    camera.position.copy(target).addScaledVector(axis.z, FAR);
    camera.up.set(0, 1, 0);
    camera.lookAt(target);
    const n = camera.near / FAR;
    camera.projectionMatrix.makePerspective(
      (shot.x - (w / 2) * shot.unit) * n,
      (shot.x + (w / 2) * shot.unit) * n,
      (shot.y + (h / 2) * shot.unit) * n,
      (shot.y - (h / 2) * shot.unit) * n,
      camera.near,
      camera.far,
      camera.coordinateSystem,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    mark.uFrom.value = 1 - side * 2;
    mark.uNear.value = ease((1 / shot.unit - 15) / 4);
    const l = base - 0.95; // the light walks along, so the visible faces stay lit
    const blue = 1 - side; // over blue the sun stands higher and shadows are deeper
    sun.position.set(Math.sin(l) * 31, 25 + blue * 5, Math.cos(l) * 31);
    sun.color.lerpColors(SUN[0], SUN[1], side);
    sun.intensity = 3.3 - blue * 0.2;
    sky.color.lerpColors(ABOVE[0], ABOVE[1], side);
    sky.groundColor.lerpColors(BELOW[0], BELOW[1], side);
    ground.material.color.lerpColors(SHADE[0], SHADE[1], side);
    ground.material.opacity = (0.36 + blue * 0.14) * (1 - ease(pulled.p * 5)) * (1 - ease(erupting - 0.5));
    const cover = Math.max(18, Math.max(reach, spread[k]) + 3);
    if (Math.abs(sc.right - cover) > 0.5) {
      sc.left = sc.bottom = -cover;
      sc.right = sc.top = cover;
      sc.updateProjectionMatrix();
    }
  }

  /** The camera follows the pointer a little, drifts when left alone, and swings back after being dragged. */
  function moveEye(dt: number): number {
    if (still) {
      eye.yaw = turn.yaw; eye.pitch = turn.pitch;
      if (!turning) turn.yaw = turn.pitch = eye.yaw = eye.pitch = 0;
      return 0;
    }
    if (!turning) {
      const k = Math.exp(-dt * 1.6);
      turn.yaw = Math.atan2(Math.sin(turn.yaw), Math.cos(turn.yaw)) * k;
      turn.pitch *= k;
    }
    const drift = Math.max(1 - ease(view.step), 1 - ease(AT.end - view.step));
    const yaw = turn.yaw * swingBy - look.x * 0.13 * swingBy + Math.sin(time * 0.35) * 0.05 * drift;
    const pitch = turn.pitch + look.y * 0.07 + Math.sin(time * 0.27) * 0.015 * drift;
    const k = 1 - Math.exp(-dt * (turning ? 22 : 5));
    const dy = yaw - eye.yaw, dp = pitch - eye.pitch;
    eye.yaw += dy * k;
    eye.pitch += dp * k;
    return Math.abs(dy) + Math.abs(dp) + Math.abs(turn.yaw) + Math.abs(turn.pitch);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 2));
    renderer.setSize(w, h, false);
    dirty = true;
    wake();
  }
  const watcher = new ResizeObserver(resize);
  const project: Project = (p) => {
    p3.set(p[0], p[1], p[2]).project(camera);
    return [((p3.x + 1) / 2) * canvas.clientWidth, ((1 - p3.y) / 2) * canvas.clientHeight];
  };

  // ---- loop: runs only while something moves --------------------------------
  let raf = 0;
  let last = 0;
  let debt = 0;
  let dirty = true;
  let alone = 0;
  function wake() {
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function tick(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let energy = still ? 0 : 1; // stays 1 if this frame was too short for a step, so waking up never fizzles out
    if (still && held < 0) {
      settle();
      people.rest(complete());
    } else {
      if (held >= 0 && dt > 0) {
        tmp.copy(grip).sub(lastGrip).divideScalar(dt);
        throwV.lerp(tmp, 0.35);
        lastGrip.copy(grip);
      }
      debt += dt;
      while (debt >= STEP) {
        time += STEP;
        setGoals();
        energy = step(STEP);
        if (!still && (view.step < 0.9 || view.step > AT.end - 0.9)) people.step(STEP, view.step < 1 ? placed : ended, mark.uSigned.value >= READ);
        if (!placed && view.step < 0.05 && held < 0 && (alone += STEP) > LONELY) place();
        debt -= STEP;
      }
    }
    write();
    const at = still ? near() : view.step;
    people.write((1 - ease(Math.min(at, AT.end - at) * 2.6)) * (1 - ease(erupting * 2 - 1.6)), still ? 0 : dt, 1 - side * 2);
    const swing = moveEye(dt);
    const living = erupting > 0 || pulled.p > 0 || (!still && (view.step < 0.95 || view.step > AT.end - 0.95));
    if (dirty || living || swing > 0.0005) frame();
    dirty = false;
    const helped = erupting <= 0.8 && giant.write(helper, paste, camera, canvas.clientWidth, canvas.clientHeight, FAR, side);
    if (!still) mark.uSigned.value = finished() ? Math.min(READ, mark.uSigned.value + dt / 0.75) : Math.max(0, Math.min(SIGNED, mark.uSigned.value) - dt * 5);
    mark.uHeat.value = 0;
    cool();
    if (erupting > 0 && (erupting -= dt) <= 0) people.cheer();
    suck(mesh, true);
    if (people.mesh.visible) suck(people.mesh, false);
    if (helped) {
      for (const mesh of giant.meshes) if (mesh.visible) suck(mesh, false);
      renderer.render(giant.world, camera);
      renderer.clearDepth(); // the blocks are always in front of him
      renderer.autoClear = false;
    }
    renderer.render(scene, camera);
    renderer.autoClear = true;
    opts.onDraw(view.step, project);
    if (visible && (energy > 0.4 || held >= 0 || turning || living || swing > 0.002 || debt > 0.02)) raf = requestAnimationFrame(tick);
  }

  setGoals();
  frame();
  write();
  people.write(1, 0, 1 - side * 2);
  resize();
  watcher.observe(canvas);
  renderer.render(scene, camera);
  opts.onReady();

  return {
    setSide(v) {
      side = v;
      dirty = true;
      wake();
    },
    setStill(next) {
      still = next;
      dirty = true;
      wake();
    },
    setVisible(next) {
      if (next && !visible && Math.abs(view.step - slept) > 0.02) settle();
      if (!next && visible) slept = view.step;
      visible = next;
      if (next) wake();
      else cancelAnimationFrame(raf), (raf = 0);
    },
    placeKeystone: place,
    setView(next) {
      if (next.narrow !== view.narrow) {
        steps = story(blocks, next.narrow);
        measure();
      }
      view = next;
      if (pointed.index >= 0 && Math.abs(view.step - AT[pointed.step]) > 0.5) opts.onPoint(pointed.step, -1);
      dirty = true;
      wake();
    },
    point(step, index) {
      pointed.step = step;
      pointed.index = index;
      wake();
    },
    arrange(next) {
      const walks = next.stand !== undefined && next.stand !== choice.stand;
      Object.assign(choice, next);
      measure();
      if (walks && !still && near() === AT.path) vel[KEYSTONE * 3 + 1] += 13; // it hops over
      wake();
    },
    giant(pose, goo = null) {
      helper = pose;
      paste = goo;
      dirty = true;
      wake();
    },
    expect() {
      if (expected || helper || paste) return;
      expected = true;
      const parts = [...giant.meshes, ...giant.world.getObjectsByProperty("type", "Mesh")];
      const shown = parts.map((part) => part.visible);
      parts.forEach((part) => (part.visible = true));
      renderer.render(giant.world, camera);
      parts.forEach((part, n) => (part.visible = shown[n]));
      renderer.render(scene, camera);
    },
    helps() {
      const box = (helper ?? paste)?.pill.getBoundingClientRect();
      return !!box?.width && box.bottom > -box.height * 2 && box.top < canvas.clientHeight + box.height * 3;
    },
    pull(p, mouth) {
      Object.assign(pulled, { p, mouth });
      wake();
    },
    erupt,
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      watcher.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("touchstart", onTouch);
      people.dispose();
      giant.dispose();
      geometry.dispose();
      mark.dispose();
      mesh.material.dispose();
      mesh.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      renderer.dispose();
    },
  };
}
