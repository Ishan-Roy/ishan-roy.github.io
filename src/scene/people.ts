import { Color, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry } from "three";
import { RAMP } from "@/generated/palette";
import { archTilt, archY, GAP, HALF, rng } from "./layouts";

/** Where feet stand on the bridge: on top of a tilted block, not at its middle. */
const deck = (z: number) => archY(z) + 0.5 / Math.cos(archTilt(z)) + 0.06;
const CLIMB = 6.9; // people climb on and off at the last stone, the one that stands on the ground

/**
 * The people who live here. Half belong to business, half to IT. Until the last block is in place they walk up to
 * the gap, wait and turn back. Once it is, they cross, and what they carry changes colour on the way.
 *
 * Two of them are bigger and stand in front, one from each side, furious with each other. When the last block has
 * joined their halves they meet on it, hug, and walk on like everyone else.
 */
const N = 24;
const PARTS = 3; // body, head, parcel
const EDGE = GAP / 2 + 2.5; // how close they come to the gap: they leave the two in front some room
const BIG = 1.7;
const EACH = 12; // body, head, two arms, two fists, two brows, two eyes, two halves of a mouth
/** Where the two stand: opposite corners of the gap, so the waiting block hides neither, whichever bank it is seen from. */
const CORNER = { x: 1.05, z: GAP / 2 + 1.5 };
/** Where they hug: on the last block. With reduced motion beside it, since there they stay and would hide the name. */
const ON = { x: 0, z: 0 };
const ASIDE = { x: -1.15, z: 1.75 };
const APART = 0.31; // from the middle of a hug to each of them
const SLANT = Math.SQRT1_2; // they face each other straight across the screen
const MARCH = 3.5; // blocks per second on their way to the quarrel
const FIRST_STONES = 0.9; // seconds until there is something to walk on
const MEET = 0.95, HUG = 2, LET_GO = 0.3; // seconds
const BUSINESS_COATS = ["#a8d4fb", "#ffffff", "#478eee"];
const IT_COATS = ["#4a2c1d", "#f0dcc0", "#b8743a"];
const SKIN = ["#8a5a3a", "#e2b48c", "#5f3b26", "#c98f63"];

interface Person {
  path: Vector3[];
  at: number[]; // distance along the path at each point
  gap: [number, number]; // where to stop on either side while the bridge is open
  s: number;
  dir: 1 | -1;
  speed: number;
  rest: number;
  gait: number;
  yaw: number;
  hop: number;
  hopV: number;
  /** still beside the path by this much */
  off: number;
}
type Mood = "angry" | "calm" | "meet" | "aside" | "walk";

/** `settled`: already out on the bridge. Otherwise they start on the ground, since the bridge is still being built. */
export function createPeople(geometry: BufferGeometry, settled: boolean) {
  const rand = rng(77);
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.8 }), N * PARTS + 2 * EACH);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const tint = new Color();
  const ramp = RAMP.map((c) => new Color(c));
  const v = new Vector3();
  const w = new Vector3();

  /** Coat and skin of the two in front. Brows and eyes are dark. */
  const skins = [new Color(), new Color()];
  function dress(k: number, coat: string, skin: string) {
    skins[k].set(skin);
    for (let n = 0; n < EACH; n++) mesh.setColorAt(N * PARTS + k * EACH + n, tint.set(n === 1 || n === 4 || n === 5 ? skin : n > 5 ? "#2a160d" : coat));
  }

  const people = Array.from({ length: N + 2 }, (_, i): Person => {
    const it = i % 2 === 1;
    const front = i >= N;
    const x = front ? (it ? 1 : -1) : i % 4 < 2 ? 1 : -1; // both sides of the bridge, so some are in view from either bank
    const lane = front ? x * CORNER.x : ((i % 3) - 1) * 0.95 + (rand() - 0.5) * 0.25;
    const path = [
      new Vector3(x * (5 + rand() * 1.8), 0, 8.4 + rand() * 4),
      new Vector3(x * (4.6 + rand() * 0.6), 0, 7.4),
      new Vector3(x * 2.6, 0, 7),
      new Vector3(x * 2.05, 0, CLIMB),
      new Vector3(x * 2.05, deck(CLIMB) + 0.25, CLIMB),
    ];
    for (let k = 0; k <= 20; k++) {
      const z = CLIMB * (1 - k / 10);
      path.push(new Vector3(lane, deck(z), z));
    }
    path.push(new Vector3(x * 2.05, deck(CLIMB) + 0.25, -CLIMB), new Vector3(x * 2.05, 0, -CLIMB), new Vector3(x * 2.6, 0, -7), new Vector3(x * (3.6 + rand() * 0.6), 0, -7.4), new Vector3(x * (3.9 + rand() * 1.8), 0, -8.6 - rand() * 4));
    const at = [0];
    for (let k = 1; k < path.length; k++) at.push(at[k - 1] + path[k].distanceTo(path[k - 1]));
    const stop = (z: number) => {
      const k = path.findIndex((p, n) => n > 4 && p.z <= z);
      return at[k - 1] + ((path[k - 1].z - z) / (path[k - 1].z - path[k].z)) * (at[k] - at[k - 1]);
    };
    const edge = front ? CORNER.z : EDGE + Math.floor(i / 6) * 0.65 + rand() * 0.25; // the queue
    const gap: [number, number] = [stop(edge), stop(-edge)];
    const end = at[at.length - 1];
    if (front) {
      const coat = it ? "#c4824a" : BUSINESS_COATS[0];
      dress(i - N, coat, it ? "#d9a679" : "#e2b48c");
      return { path, at, gap, s: settled ? gap[it ? 1 : 0] : it ? at[at.length - 3] : at[2], dir: it ? -1 : 1, speed: 1.5, rest: settled ? 0 : FIRST_STONES, gait: it ? 2 : 0, yaw: it ? 0 : Math.PI, hop: 0, hopV: 0, off: 0 };
    }
    mesh.setColorAt(i * PARTS, tint.set((it ? IT_COATS : BUSINESS_COATS)[i % 3]));
    mesh.setColorAt(i * PARTS + 1, tint.set(SKIN[Math.floor(rand() * SKIN.length)]));
    mesh.setColorAt(i * PARTS + 2, ramp[0]);
    return {
      path, at, gap,
      s: it ? end - rand() * (settled ? end - gap[1] : end - at[at.length - 3]) : rand() * (settled ? gap[0] : at[2]),
      dir: it ? -1 : 1,
      speed: 1.1 + rand() * 1.5,
      rest: rand() * 1.6,
      gait: rand() * 6,
      yaw: 0, hop: 0, hopV: 0, off: 0,
    };
  });

  const place = (p: Person, s: number, out: Vector3) => {
    let k = 1;
    while (k < p.at.length - 1 && p.at[k] < s) k++;
    return out.lerpVectors(p.path[k - 1], p.path[k], Math.min(1, Math.max(0, (s - p.at[k - 1]) / (p.at[k] - p.at[k - 1]))));
  };

  const two = people.slice(N);
  const crowd = people.slice(0, N);
  let mood: Mood = "angry";
  let since = 0; // seconds in this mood
  let clock = 0;
  const become = (next: Mood) => ((mood = next), (since = 0));
  const spot = () => (mood === "aside" ? ASIDE : ON);
  /** The quarrel is over: from where they stand they carry on along their own path. */
  function walkOn() {
    if (mood === "meet" || mood === "aside")
      for (const p of two) {
        const { x, z } = spot();
        const k = p.path.findIndex((q, n) => n > 4 && q.z <= z + p.dir * APART * SLANT);
        const from = p.path[k - 1], to = p.path[k];
        p.s = p.at[k - 1] + ((from.z - z - p.dir * APART * SLANT) / (from.z - to.z)) * (p.at[k] - p.at[k - 1]);
        p.off = x - p.dir * APART * SLANT - from.x;
        p.rest = 0;
      }
    become("walk");
  }
  const toCorners = () => two.forEach((p) => ((p.s = p.gap[p === two[0] ? 0 : 1]), (p.dir = p === two[0] ? 1 : -1), (p.off = p.rest = 0)));

  const waits = (p: Person) => p.s === p.gap[0] || p.s === p.gap[1];

  /** `closed`: the last block is in place. `signed`: and the name on it has been read. */
  function step(dt: number, closed: boolean, signed: boolean) {
    since += dt;
    clock += dt;
    if (!closed && mood !== "angry") part();
    if (closed && (mood === "angry" || mood === "aside")) walkOn(), cross(); // nobody saw it land: it has long been finished
    if (mood === "calm" && signed && two.every(waits)) become("meet");
    if (mood === "meet" && since > MEET + HUG + LET_GO) walkOn(), cross();
    const open = mood === "walk";
    for (const p of people) {
      if (p.off) p.off *= Math.exp(-dt * 2.4);
      const end = p.at[p.at.length - 1];
      p.hopV -= 20 * dt;
      p.hop = Math.max(0, p.hop + p.hopV * dt);
      if (p.hop === 0) p.hopV = Math.max(0, p.hopV);
      if (!open && two.includes(p)) {
        if (p.rest > 0) {
          p.rest -= dt;
          continue;
        }
        const goal = p.gap[p.dir > 0 ? 0 : 1];
        if (p.s !== goal) p.gait += MARCH * dt * 4.2;
        p.s = p.dir > 0 ? Math.min(goal, p.s + MARCH * dt) : Math.max(goal, p.s - MARCH * dt);
        continue;
      }
      if (p.rest > 0) {
        if ((p.rest -= dt) > 0) continue;
        if (p.s >= end) p.dir = -1;
        else if (p.s <= 0) p.dir = 1;
        else if (!open && waits(p)) mood === "angry" ? (p.dir = p.dir > 0 ? -1 : 1) : (p.rest = 1); // waited for nothing, or stays to watch
        continue;
      }
      const before = p.s;
      p.s += p.dir * p.speed * dt;
      p.gait += p.speed * dt * 5.2;
      if (p.s <= 0 || p.s >= end) {
        p.s = Math.min(end, Math.max(0, p.s));
        p.rest = 0.3 + rand() * rand() * 6;
      } else if (!open) {
        const [a, b] = p.gap;
        if (p.dir > 0 && before <= a && p.s > a) (p.s = a), (p.rest = 2 + rand() * 3);
        else if (p.dir < 0 && before >= b && p.s < b) (p.s = b), (p.rest = 2 + rand() * 3);
      }
    }
  }

  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const size = new Vector3();
  const at = new Vector3();

  // ---- the two in front ---------------------------------------------------
  const ease = (x: number) => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x);
  const whole = new Matrix4();
  const headOf = new Matrix4();
  const lean = new Euler(0, 0, 0, "YXZ");
  const up = new Vector3(0, 1, 0);
  const shoulder = new Vector3();
  const hand = new Vector3();
  const RED = new Color("#d01c0c");
  const anger = [1, 1];
  const hug = [0, 0];
  const nod = [0, 0]; // a look down at the name
  const stride = [0, 0];
  function draw(p: Person, k: number, shown: number, dt: number, from: number) {
    const follow = (now: number, to: number, rate: number) => (dt ? now + (to - now) * (1 - Math.exp(-dt * rate)) : to);
    const other = p.dir; // the way to the other one, along the slant
    const holding = mood === "aside" || (mood === "meet" && since > MEET - 0.2 && since < MEET + HUG);
    anger[k] = follow(anger[k], mood === "angry" ? 1 : 0, 9);
    hug[k] = follow(hug[k], holding ? 1 : 0, 9);
    nod[k] = follow(nod[k], mood === "calm" ? 1 : 0, 9);
    const cross = anger[k], warm = hug[k];

    place(p, p.s, v);
    v.x += p.off;
    let walking = p.rest <= 0 && (mood === "walk" || (mood !== "aside" && !waits(p)));
    let to = Math.atan2(p.dir * SLANT, -p.dir * SLANT);
    if (mood === "walk" || walking) {
      place(p, p.s + p.dir * 0.3, w);
      if (Math.hypot(w.x - v.x, w.z - v.z) > 0.05) to = Math.atan2(w.x - v.x, w.z - v.z);
      else to = p.yaw;
    } else if (mood === "meet" || mood === "aside") {
      const near = mood === "aside" ? 1 : ease(since / MEET);
      const { x, z } = spot();
      v.x += (x - other * APART * SLANT - v.x) * near;
      v.z += (z + other * APART * SLANT - v.z) * near;
      v.y = deck(v.z);
      walking = near < 1;
      if (walking) p.gait += dt * 10;
    }
    const d = Math.atan2(Math.sin(to - p.yaw), Math.cos(to - p.yaw));
    p.yaw += follow(0, d, 9);
    const yaw = p.yaw - other * from * 0.6 * cross; // as on a stage: turned a little to whoever is looking

    // Both stamp and shake their fists, each in a rhythm of their own.
    stride[k] = follow(stride[k], walking ? 1 : 0, 14);
    const t = clock * (k ? 1 : 1.13) + k * 0.4;
    const stamp = Math.abs(Math.sin(t * 6.5)) * cross * (1 - stride[k]);
    const swing = Math.sin(p.gait) * stride[k];
    const rock = Math.sin(since * 2.6) * 0.05 * warm;
    const s = BIG * shown;
    q.setFromEuler(lean.set(0.2 * cross + 0.05 * Math.sin(t * 6.5) * cross + 0.07 * warm, yaw + Math.sin(t * 5.3) * 0.12 * cross, swing * 0.07 + rock * other));
    whole.compose(at.set(v.x, v.y + (stamp * 0.12 + Math.abs(swing) * 0.1 + p.hop) * shown, v.z), q, size.setScalar(s));
    const first = N * PARTS + k * EACH;
    const put = (n: number, on: Matrix4) => mesh.setMatrixAt(first + n, m.compose(at, q, size).premultiply(on));

    q.identity();
    at.set(0, 0.36, 0), size.set(0.46, 0.72, 0.34), put(0, whole);
    // chin up in anger, down to read the name, cheek to cheek in the hug
    q.setFromEuler(lean.set(0.3 * nod[k] - 0.42 * cross, 0, Math.sin(t * 13) * 0.07 * cross - 0.16 * warm));
    headOf.compose(at.set(0.13 * warm, 0.92, 0.05 * cross), q, size.setScalar(1)).premultiply(whole);
    q.identity();
    at.set(0, 0, 0), size.setScalar(0.36), put(1, headOf);
    for (const side of [-1, 1]) {
      const n = side > 0 ? 1 : 0;
      const shake = Math.cos(t * 17 + n * 1.9);
      // hanging, or a fist in the air, or round the other's back
      hand.set(side * 0.32, 0.24, side * swing * 0.18);
      hand.lerp(at.set(side * 0.47, 0.98 + shake * 0.15, 0.2 + shake * 0.08), cross);
      hand.lerp(at.set(side * 0.25, 0.6 + n * 0.12, 0.5), warm);
      shoulder.set(side * 0.29, 0.62, 0);
      const long = hand.distanceTo(shoulder);
      q.setFromUnitVectors(up, at.copy(hand).sub(shoulder).divideScalar(long));
      at.addVectors(hand, shoulder).multiplyScalar(0.5), size.set(0.15, long + 0.08, 0.15), put(2 + n, whole);
      at.copy(hand), size.setScalar(0.19), put(4 + n, whole);
      q.setFromEuler(lean.set(0, 0, side * (0.55 * cross - 0.05)));
      at.set(side * 0.09, 0.115 - 0.05 * cross, 0.18), size.set(0.12 + 0.03 * cross, 0.03 + 0.02 * cross, 0.04), put(6 + n, headOf);
      q.identity();
      at.set(side * 0.09, 0, 0.18), size.set(0.055, 0.07, 0.03), put(8 + n, headOf);
      // shouting, or a smile
      q.setFromEuler(lean.set(0, 0, side * (0.45 - 0.8 * cross)));
      at.set(side * 0.035, -0.105, 0.18), size.set(0.085, 0.028 + (0.045 + 0.03 * Math.sin(t * 9)) * cross, 0.03), put(10 + n, headOf);
    }
    mesh.setColorAt(first + 1, tint.copy(skins[k]).lerp(RED, cross * (0.82 + Math.sin(t * 6.5) * 0.12)));
  }

  /** `from`: which bank it is seen from, 1 business to -1 IT. */
  function write(shown: number, dt: number, from = 1) {
    mesh.visible = shown > 0.01;
    if (!mesh.visible) return;
    two.forEach((p, k) => draw(p, k, shown, dt, from));
    crowd.forEach((p, i) => {
      place(p, p.s, v);
      place(p, p.s + p.dir * 0.3, w).sub(v);
      const flat = Math.hypot(w.x, w.z);
      const rise = flat > 0.1 ? Math.max(0, w.y / flat) : 0; // hold the parcel clear of the slope
      if (flat > 0.02) {
        const to = Math.atan2(w.x, w.z);
        const d = Math.atan2(Math.sin(to - p.yaw), Math.cos(to - p.yaw));
        p.yaw += dt ? d * Math.min(1, dt * 9) : d;
      }
      const walking = p.rest <= 0;
      const bob = walking ? Math.abs(Math.sin(p.gait)) * 0.1 : 0;
      const sway = walking ? Math.sin(p.gait) * 0.09 : 0;
      q.setFromEuler(e.set(0, p.yaw, sway));
      const y = v.y + (bob + p.hop) * shown;
      const put = (part: number, up: number, ahead: number, sx: number, sy: number, sz: number) => {
        at.set(v.x + Math.sin(p.yaw) * ahead * shown, y + up * shown, v.z + Math.cos(p.yaw) * ahead * shown);
        mesh.setMatrixAt(i * PARTS + part, m.compose(at, q, size.set(sx * shown, sy * shown, sz * shown)));
      };
      put(0, 0.36, 0, 0.46, 0.72, 0.34);
      put(1, 0.92, 0, 0.36, 0.36, 0.36);
      put(2, 0.5 + Math.min(1, rise) * 0.4, 0.36, 0.38, 0.38, 0.38);
      const t = Math.min(1, Math.max(0, (HALF - v.z) / (HALF * 2)));
      mesh.setColorAt(i * PARTS + 2, ramp[Math.round(t * (ramp.length - 1))]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }

  /** The bridge has just opened again: whoever was in the middle steps back to a side, and the two are at it again. */
  function part() {
    for (const p of crowd) if (p.s > p.gap[0] && p.s < p.gap[1]) p.s = p.dir > 0 ? p.gap[0] : p.gap[1];
    toCorners();
    become("angry");
  }
  /** The way is free: those who waited for it go first. */
  function cross() {
    for (const p of crowd) if (waits(p)) p.rest = Math.min(p.rest, rand() * 0.6);
  }

  return {
    mesh,
    step,
    write,
    /** The last block has just gone in: the two forget what it was about. */
    meet() {
      if (mood === "angry") become("calm");
    },
    /** Nothing moves: they stand at the gap, or in each other's arms beside the name. */
    rest(closed: boolean) {
      if (!closed) mood === "angry" ? toCorners() : part();
      else if (mood !== "walk") become("aside");
    },
    /** Everybody jumps, or only those near a point. */
    cheer(near?: Vector3, reach = 1.6) {
      for (const p of people) {
        if (p.hop > 0) continue;
        if (near && mood !== "walk" && two.includes(p)) continue;
        if (near && Math.hypot(place(p, p.s, v).x - near.x, v.z - near.z) > reach) continue;
        p.hopV = 4.2 + rand() * 2.2;
        // Whoever waits at the gap stays to see what happens, the others come.
        if (!near) p.rest = waits(p) ? Math.max(p.rest, 3) : Math.min(p.rest, 0.5 + rand() * 0.7);
      }
    },
    /** For the tests: what the two are up to, and how many the others are. */
    look: () => ({ mood, crowd: N, first: N * PARTS, each: EACH }),
    dispose() {
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
    },
  };
}
