import { Color, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3, type BufferGeometry } from "three";
import { RAMP } from "@/generated/palette";
import { archTilt, archY, GAP, HALF, rng } from "./layouts";

/** Where feet stand on the bridge: on top of a tilted block, not at its middle. */
const deck = (z: number) => archY(z) + 0.5 / Math.cos(archTilt(z)) + 0.06;
const CLIMB = 5.6; // people climb on and off beside the foot of the bridge

/**
 * The people who live here. Half belong to business, half to IT. Until the last block is in place they walk up to
 * the gap, wait and turn back. Once it is, they cross, and what they carry changes colour on the way.
 */
const N = 24;
const PARTS = 3; // body, head, parcel
const EDGE = GAP / 2 + 0.88; // how close they come to the gap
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
}

/** `settled`: already out on the bridge. Otherwise they start on the ground, since the bridge is still being built. */
export function createPeople(geometry: BufferGeometry, settled: boolean) {
  const rand = rng(77);
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.8 }), N * PARTS);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const tint = new Color();
  const ramp = RAMP.map((c) => new Color(c));
  const v = new Vector3();
  const w = new Vector3();

  const people = Array.from({ length: N }, (_, i): Person => {
    const it = i % 2 === 1;
    const x = i % 4 < 2 ? 1 : -1; // both sides of the bridge, so some are in view from either bank
    const lane = ((i % 3) - 1) * 0.95 + (rand() - 0.5) * 0.25;
    const path = [
      new Vector3(x * (5 + rand() * 1.8), 0, 8.4 + rand() * 4),
      new Vector3(x * (4.6 + rand() * 0.6), 0, 7),
      new Vector3(x * 2.4, 0, 6),
      new Vector3(x * 2.05, 0, CLIMB),
      new Vector3(x * 2.05, deck(CLIMB) + 0.25, CLIMB),
    ];
    for (let k = 0; k <= 20; k++) {
      const z = CLIMB * (1 - k / 10);
      path.push(new Vector3(lane, deck(z), z));
    }
    path.push(new Vector3(x * 2.05, deck(CLIMB) + 0.25, -CLIMB), new Vector3(x * 2.05, 0, -CLIMB), new Vector3(x * 2.4, 0, -6), new Vector3(x * (3.6 + rand() * 0.6), 0, -7.2), new Vector3(x * (3.9 + rand() * 1.8), 0, -8.6 - rand() * 4));
    const at = [0];
    for (let k = 1; k < path.length; k++) at.push(at[k - 1] + path[k].distanceTo(path[k - 1]));
    const stop = (z: number) => {
      const k = path.findIndex((p, n) => n > 4 && p.z <= z);
      return at[k - 1] + ((path[k - 1].z - z) / (path[k - 1].z - path[k].z)) * (at[k] - at[k - 1]);
    };
    const back = Math.floor(i / 6) * 0.75 + rand() * 0.3; // the queue
    const gap: [number, number] = [stop(EDGE + back), stop(-EDGE - back)];
    const end = at[at.length - 1];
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
      yaw: 0, hop: 0, hopV: 0,
    };
  });

  const place = (p: Person, s: number, out: Vector3) => {
    let k = 1;
    while (k < p.at.length - 1 && p.at[k] < s) k++;
    return out.lerpVectors(p.path[k - 1], p.path[k], Math.min(1, Math.max(0, (s - p.at[k - 1]) / (p.at[k] - p.at[k - 1]))));
  };

  const waits = (p: Person) => p.s === p.gap[0] || p.s === p.gap[1];

  function step(dt: number, open: boolean) {
    for (const p of people) {
      const end = p.at[p.at.length - 1];
      p.hopV -= 20 * dt;
      p.hop = Math.max(0, p.hop + p.hopV * dt);
      if (p.hop === 0) p.hopV = Math.max(0, p.hopV);
      if (p.rest > 0) {
        if ((p.rest -= dt) > 0) continue;
        if (p.s >= end) p.dir = -1;
        else if (p.s <= 0) p.dir = 1;
        else if (!open && waits(p)) p.dir = p.dir > 0 ? -1 : 1; // waited for nothing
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
  function write(shown: number, dt: number) {
    mesh.visible = shown > 0.01;
    if (!mesh.visible) return;
    people.forEach((p, i) => {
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

  return {
    mesh,
    step,
    write,
    /** The bridge has just opened again: whoever was in the middle steps back to a side. */
    part() {
      for (const p of people) if (p.s > p.gap[0] && p.s < p.gap[1]) p.s = p.dir > 0 ? p.gap[0] : p.gap[1];
    },
    /** Everybody jumps, or only those near a point. */
    cheer(near?: Vector3, reach = 1.6) {
      for (const p of people) {
        if (p.hop > 0) continue;
        if (near && Math.hypot(place(p, p.s, v).x - near.x, v.z - near.z) > reach) continue;
        p.hopV = 4.2 + rand() * 2.2;
        // Whoever waits at the gap stays to see what happens, the others come.
        if (!near) p.rest = waits(p) ? Math.max(p.rest, 3) : Math.min(p.rest, 0.5 + rand() * 0.7);
      }
    },
    /** The bridge is finished: those who waited for it cross first. */
    cross() {
      for (const p of people) if (waits(p)) p.rest = Math.min(p.rest, rand() * 0.6);
    },
    dispose() {
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
    },
  };
}
