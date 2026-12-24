import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type PerspectiveCamera, type ShadowMaterial, Vector3 } from "three";
import { BUSINESS_TONES, IT_TONES } from "@/generated/palette";
import { handAt, MOUTH, WHOLE, type Bead, type Paste, type Pose } from "./grip";

/**
 * The tube the search turns into, and what comes out of it. Both are measured in the window's own pixels, from the middle
 * of the search, on a plane that faces the camera. So they fit exactly on what the page itself draws. y goes up here.
 */
const MAX = 64; // skills
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => ((x = clamp((x - a) / (b - a))), x * x * (3 - 2 * x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const bump = (x: number, wide: number) => Math.exp(-((x / wide) ** 2));
const backOut = (x: number, over = 1.5) => 1 + (over + 1) * (x - 1) ** 3 + over * (x - 1) ** 2;

/** Colours of what comes out: its own, and a stripe of each side. [business, IT] */
const OWN = [new Color("#ffffff"), new Color("#4a2c1d")];
const STRIPE_A = [new Color(BUSINESS_TONES[1]), new Color(IT_TONES[1])];
const STRIPE_B = [new Color(IT_TONES[0]), new Color(BUSINESS_TONES[1])];

/** Half a turn round the front, from the top to the bottom. Where a stripe begins or ends there are two of the same, so its
 *  edge stays sharp. 0: its own colour, 1 and 2: the stripes. */
const ROUND: [number, 0 | 1 | 2][] = [[0, 0], [0.07, 0], [0.15, 0], [0.22, 0], [0.22, 1], [0.28, 1], [0.34, 1], [0.34, 0], [0.43, 0], [0.52, 0], [0.6, 0], [0.6, 2], [0.66, 2], [0.72, 2], [0.72, 0], [0.8, 0], [0.9, 0], [1, 0]];
const CAP = 7; // rings from an end of a piece to where it is as thick as it gets
const RINGS = CAP * 2 + 3; // and one in its middle
const EDGE = Array.from({ length: CAP + 1 }, (_, j) => 1 - Math.cos((j / CAP) * (Math.PI / 2)));

/** A strip of rings, each with the same number of points. */
function skin(rings: number, round: number, colours = 3) {
  const n = rings * round;
  const g = new BufferGeometry();
  const make = (size: number) => new BufferAttribute(new Float32Array(n * size), size).setUsage(DynamicDrawUsage);
  g.setAttribute("position", make(3)).setAttribute("normal", make(3)).setAttribute("color", make(colours));
  const index: number[] = [];
  for (let r = 0; r < rings - 1; r++)
    for (let c = 0; c < round - 1; c++) {
      const a = r * round + c, d = a + round;
      index.push(a, a + 1, d + 1, a, d + 1, d);
    }
  g.setIndex(index);
  return g;
}
const list = (g: BufferGeometry, name: string) => g.getAttribute(name).array as Float32Array;
const sent = (g: BufferGeometry) => ["position", "normal", "color"].forEach((name) => (g.getAttribute(name).needsUpdate = true));

export function createPaste(shade: ShadowMaterial) {
  const group = new Group();
  group.matrixAutoUpdate = false;
  const add = <M extends MeshStandardMaterial | MeshBasicMaterial>(g: BufferGeometry, m: M, solid: boolean) => {
    const mesh = new Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = solid;
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  };
  const rope = add(skin(MAX * RINGS, ROUND.length), new MeshStandardMaterial({ roughness: 0.34, vertexColors: true }), true);
  const under = add(skin(MAX * RINGS, 4, 4), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }), false);
  under.renderOrder = -1;

  // ---- the tube -----------------------------------------------------------
  /** From the mouth to the folded end, as parts of its half height from either end or of its length: [from, at] */
  const along: { at: (w: number, h: number) => number; mouth: number; dye: 0 | 1 | 2 | 3 }[] = [];
  const ring = (at: (w: number, h: number) => number, dye: 0 | 1 | 2 | 3 = 0, mouth = -1) => along.push({ at, mouth, dye });
  for (let k = 0; k <= 12; k++) ring((w) => -w / 2, 0, 1 - k / 12);
  for (let k = 1; k <= 12; k++) ring((w, h) => -w / 2 + h * (1 - Math.cos((k / 12) * (Math.PI / 2))));
  const band = (from: number, wide: number, dye: 1 | 2) => [[0, 0], [0, dye], [wide / 2, dye], [wide, dye], [wide, 0]].forEach(([d, c]) => ring((w, h) => -w / 2 + h * 1.12 + from + d, c as 0 | 1 | 2));
  band(4, 7, 1);
  band(15, 7, 2);
  for (let k = 0; k <= 40; k++) ring((w, h) => mix(-w / 2 + h * 1.12 + 27, w / 2 - h, k / 40));
  for (let k = 1; k <= 14; k++) ring((w, h) => w / 2 - h + h * Math.sin((k / 14) * (Math.PI / 2)), k === 9 || k === 11 ? 3 : 0);
  const TURN = 16; // points from the top to the bottom of it
  const tube = add(skin(along.length, TURN), new MeshStandardMaterial({ roughness: 0.3, vertexColors: true }), true);

  const own = new Color(), dyeA = new Color(), dyeB = new Color(), c = new Color();
  const v = new Vector3(), right = new Vector3(), up = new Vector3(), eye = new Vector3(), centre = new Vector3();
  let near = 0; // how much closer something seems for every pixel it stands out

  /** Puts the plane where the search is, `far` from the camera. */
  function face(pill: DOMRect, camera: PerspectiveCamera, w: number, h: number, far: number) {
    const p = camera.projectionMatrix.elements;
    const k = (2 / h) * (far / p[5]);
    const x = ((pill.left + pill.width / 2) / w) * 2 - 1, y = 1 - ((pill.top + pill.height / 2) / h) * 2;
    centre.set(((x + p[8]) * far) / p[0], ((y + p[9]) * far) / p[5], -far).applyMatrix4(camera.matrixWorld);
    right.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(k);
    up.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(k);
    eye.setFromMatrixPosition(camera.matrixWorld).sub(centre);
    near = k / eye.length();
    group.matrix.makeBasis(right, up, eye.setLength(k)).setPosition(centre);
    group.matrixWorldNeedsUpdate = true;
  }

  /** How high and how deep the tube is at x, half of it, in pixels. */
  const size = { y: 0, z: 0 };
  function sizeAt(x: number, w: number, h: number, pose: Pose) {
    const m = pose.tube;
    const l = x + w / 2, r = w / 2 - x; // from its two ends
    const end = Math.min(l, r);
    const pill = end < h ? Math.sqrt(Math.max(0, h * h - (h - end) ** 2)) : h;
    // round shoulders and a collar at the mouth, flat and folded at the other end
    const shoulder = l < 9 ? h * 0.52 : mix(h * 0.52, h, Math.sqrt(1 - (1 - clamp((l - 9) / (h * 0.8))) ** 2));
    const fold = smooth(0, w * 0.42, r - 9);
    size.y = mix(pill, r < 9 ? h * 1.04 : mix(h * 1.0, shoulder, clamp(r / 40)), m);
    size.z = mix(pill, Math.min(shoulder, mix(2.5, h, Math.sqrt(fold))), m);

    const press = pose.press * pose.grip;
    const inside = smooth(6, 34, l) * smooth(6, 22, r); // the ends keep their shape
    let held = 0;
    for (const side of [-1, 1] as const) held = Math.max(held, bump(x - handAt(side, pose.flat) * w, h * 0.72));
    const back = handAt(1, pose.flat) * w;
    // what is pushed away has to go somewhere: next to his hands, and on to the mouth
    const beside = bump(x - mix(back, -0.21 * w, 0.48), h * mix(1.1, 0.8, clamp(pose.flat))) * 0.9 + bump(l - h * 1.35, h * 0.62) + bump(r - h * 1.1, h * 0.5) * 0.4 * (1 - clamp(pose.flat * 2));
    const wave = Math.sin(Math.PI * clamp(pose.wave)) * bump(x - mix(back, -w / 2 + h, clamp(pose.wave)), h * 0.7);
    const p = Math.max(0, press);
    size.y *= 1 + inside * (beside * p * 0.24 + wave * 0.16 - Math.min(0, press) * 0.22);
    size.z *= 1 + inside * (beside * p * 0.3 + held * p * 0.2 - Math.min(0, press) * 0.2);
    size.y *= 1 - held * p * 0.52;
    // emptied from the back, and a little crumpled
    const empty = clamp(pose.flat * 1.7) * smooth(back - 0.03 * w, back + 0.09 * w, x) * smooth(4, 20, r);
    size.y *= 1 - empty * (0.3 + 0.035 * Math.sin(x * 0.31) + 0.03 * Math.sin(x * 0.17 + 1));
    size.z *= 1 - empty * 0.62;
    return size;
  }

  function writeTube(pose: Pose, w: number, h: number) {
    const pos = list(tube.geometry, "position"), nor = list(tube.geometry, "normal"), col = list(tube.geometry, "color");
    const m = pose.tube;
    const [cos, sin] = [Math.cos(pose.tilt), Math.sin(pose.tilt)];
    const xs: number[] = [], ys: number[] = [], zs: number[] = [];
    for (const { at, mouth } of along) {
      const x = at(w, h);
      if (mouth < 0) {
        const s = sizeAt(x, w, h, pose);
        xs.push(x), ys.push(s.y), zs.push(s.z);
      } else {
        // the mouth, with a thread on it
        const r = m * (mouth > 0.96 ? h * 0.3 : h * (0.4 + 0.035 * Math.sin(mouth * 19)));
        xs.push(x - mouth * MOUTH * m), ys.push(r), zs.push(r);
      }
    }
    let i = 0;
    for (let k = 0; k < along.length; k++) {
      const a = Math.max(0, k - 1), b = Math.min(along.length - 1, k + 1);
      const ds = Math.max(0.01, xs[b] - xs[a]);
      const dy = (ys[b] - ys[a]) / ds, dz = (zs[b] - zs[a]) / ds;
      const { dye, mouth } = along[k];
      c.copy(dye === 1 ? dyeA : dye === 2 ? dyeB : own).lerp(own, dye ? 1 - m : 0);
      if (dye === 3) c.multiplyScalar(1 - 0.4 * m);
      c.multiplyScalar(mouth >= 0 ? 0.7 : mix(1, 0.8, m)); // in full light it would lose its shape
      for (let n = 0; n < TURN; n++, i += 3) {
        const angle = (n / (TURN - 1)) * Math.PI;
        const co = Math.cos(angle), si = Math.sin(angle);
        const flat = 1 - zs[k] * si * near;
        const x = xs[k] * flat, y = ys[k] * co * flat;
        pos[i] = x * cos - y * sin, pos[i + 1] = x * sin + y * cos, pos[i + 2] = zs[k] * si;
        v.set(-(dy * co * co + dz * si * si), co * (zs[k] + 0.01), si * (ys[k] + 0.01));
        const long = Math.hypot(v.y, v.z) || 1;
        (v.y /= long), (v.z /= long), v.normalize();
        nor[i] = v.x * cos - v.y * sin, nor[i + 1] = v.x * sin + v.y * cos, nor[i + 2] = v.z;
        c.toArray(col, i);
      }
    }
    sent(tube.geometry);
  }

  // ---- what comes out -----------------------------------------------------
  /** The way of the rope: out of the mouth, down, and along the first row. */
  const WAY = 28;
  const wx = new Float32Array(WAY + 1), wy = new Float32Array(WAY + 1), wl = new Float32Array(WAY + 1);
  const spot = { x: 0, y: 0, tx: 1, ty: 0 };
  let lying = 0; // where the rope lies
  function way(x: number, y: number, floor: number) {
    lying = floor;
    const wide = mix(76, 128, clamp((y - floor) / 200));
    for (let k = 0; k <= WAY; k++) {
      const t = k / WAY;
      wx[k] = x - wide * t;
      wy[k] = mix(y, floor, smooth(0, 1, t));
      wl[k] = k ? wl[k - 1] + Math.hypot(wx[k] - wx[k - 1], wy[k] - wy[k - 1]) : 0;
    }
  }
  /** The spot `s` pixels from the mouth. `m`: which part of the rope that is, since it lies in waves. */
  function spotAt(s: number, m: number) {
    if (s <= 0) return (spot.x = wx[0] - s), (spot.y = wy[0]), (spot.tx = 1), (spot.ty = 0), spot;
    const over = s - wl[WAY];
    const lies = smooth(-30, 60, over);
    const wave = lies * (3.4 * Math.sin(m * 0.034) + 2.2 * Math.sin(m * 0.071 + 1.3));
    if (over >= 0) {
      spot.x = wx[WAY] - over, spot.y = lying + wave, spot.tx = 1, spot.ty = lies * (0.116 * Math.cos(m * 0.034) + 0.156 * Math.cos(m * 0.071 + 1.3));
    } else {
      let k = 1;
      while (wl[k] < s) k++;
      const t = (s - wl[k - 1]) / (wl[k] - wl[k - 1]);
      spot.x = mix(wx[k - 1], wx[k], t), spot.y = mix(wy[k - 1], wy[k], t) + wave;
      spot.tx = wx[k - 1] - wx[k], spot.ty = wy[k - 1] - wy[k];
    }
    const long = Math.hypot(spot.tx, spot.ty);
    (spot.tx /= long), (spot.ty /= long);
    return spot;
  }

  /** What falls together. */
  interface Lump {
    from: number; to: number; // where it goes, its left and right
    s: number; m: number; long: number; // where in the rope it begins, how much of it
    x: number; y: number; // its middle
    loose: number; spread: number; rush: number; // 0 … 1: off the rope, as wide as in the list, how fast it falls
  }
  interface Piece {
    bead: Bead;
    lump: Lump;
    s: number; m: number; long: number; // where in the rope its middle is, how much of it
    r: number; tall: number; // how thick, stretched upwards
    seen: boolean;
    ends: { x: number; y: number }[]; // left and right
    join: [number, number]; // how well it still holds on to the next piece on the left and on the right
  }
  const pieces: Piece[] = [];
  const lumps: Lump[] = [];
  const dot = { x: 0, y: 0 };
  // every ring of the rope: where, and how thick
  const cx = new Float32Array(MAX * RINGS), cy = new Float32Array(MAX * RINGS), cr = new Float32Array(MAX * RINGS);

  /** A spot on a piece. `q`: from -1, its left end, to 1. */
  function on({ bead, lump: l, s, m, long }: Piece, q: number) {
    const tight = m + (q * long) / 2 - l.m - l.long / 2; // from the middle of the lump
    const wide = bead.x + (q * bead.w) / 2 - (l.from + l.to) / 2;
    dot.x = l.x + mix(tight * (1 - 0.14 * l.rush), wide, l.spread);
    dot.y = l.y + l.rush * Math.min(9, l.long * 0.14) * (tight / (l.long / 2 + 1)) ** 2; // its ends come after its middle
    if (l.loose < 1) {
      const at = spotAt(s - (q * long) / 2, m + (q * long) / 2);
      dot.x = mix(at.x, dot.x, l.loose), dot.y = mix(at.y, dot.y, l.loose);
    }
    return dot;
  }

  /** The first ring from j on, `way` -1 or 1, that is at least `far` pixels off, or the last one before a break. */
  function ringFrom(j: number, way: -1 | 1, far: number) {
    let k = j;
    while (Math.abs(cx[k] - cx[j]) + Math.abs(cy[k] - cy[j]) < far) {
      const p = pieces[Math.floor(k / RINGS)], at = k % RINGS;
      if (way < 0 ? at === 0 && p.join[0] < 0.16 : at === RINGS - 1 && p.join[1] < 0.16) break;
      k += way;
    }
    return k;
  }
  /** How sharply the rope turns at ring j, per pixel. More than 0: upwards. */
  function turnOf(b: number, j: number, e: number) {
    const ax = cx[j] - cx[b], ay = cy[j] - cy[b], bx = cx[e] - cx[j], by = cy[e] - cy[j];
    const angle = Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
    return (2 * angle) / (Math.hypot(ax, ay) + Math.hypot(bx, by) || 1);
  }

  function writeRope({ beads, out, drip }: Paste, pose: Pose | null, w: number, h: number) {
    const n = Math.min(MAX, beads.length);
    const tilt = pose?.tilt ?? 0;
    const mouth = w / 2 + MOUTH - 3;
    way(-mouth * Math.cos(tilt), -mouth * Math.sin(tilt), -Math.min(...beads.map((b) => b.y)));
    const paint = beads.reduce((sum, b) => sum + b.w, 0);
    const whole = drip ? paint * 0.22 : Math.min(paint * 0.24, wl[WAY] + Math.max(0, wx[WAY] - Math.min(...beads.map((b) => b.x - b.w / 4))));
    const thick = h * 0.5;

    // ---- where everything is
    pieces.length = lumps.length = 0;
    const inOrder: Bead[] = [];
    for (const bead of beads) if (bead.nth < n) inOrder[bead.nth] = bead;
    let m = 0;
    for (const bead of inOrder) {
      const long = bead.part * whole;
      const l = (lumps[bead.lump] ??= { from: bead.x - bead.w / 2, to: 0, s: out * whole - m, m, long: 0, x: 0, y: 0, loose: 0, spread: 0, rush: 0 });
      l.to = bead.x + bead.w / 2, l.long += long;
      pieces.push({ bead, lump: l, s: out * whole - m - long / 2, m: m + long / 2, long, r: 0, tall: 1, seen: false, ends: [], join: [0, 0] });
      m += long;
    }
    for (const p of pieces) {
      const { bead: b, lump: l } = p, f = b.f;
      const middle = (l.from + l.to) / 2;
      const from = drip ? { x: Math.max(-w / 2 + h, Math.min(w / 2 - h, middle)), y: 0 } : spotAt(l.s - l.long / 2, l.m + l.long / 2);
      const fall = clamp(f / 0.46), far = Math.abs(from.y + b.y);
      const grow = clamp((f - 0.34) / 0.32);
      l.loose = drip ? 1 : smooth(0, 0.16, f);
      l.rush = Math.sin(Math.PI * fall) * Math.min(1, far / 120);
      l.spread = grow > 0 ? backOut(grow, 0.9) : 0;
      // what belongs under the tube falls clear of it, straight to its place
      l.x = mix(from.x, middle, !drip && middle > from.x ? fall * fall : 1 - (1 - fall) ** 1.5);
      l.y = mix(from.y, -b.y, fall * fall);
      const land = Math.sin(Math.PI * clamp((f - 0.42) / 0.2)) * Math.min(1, far / 90);
      p.r = mix(thick * (1 + 0.16 * l.rush), b.h / 2, 1 - (1 - grow) ** 2);
      p.tall = 1 + l.rush * 0.12 - land * 0.2;
      p.seen = f < WHOLE && (f > 0 || (!drip && p.s + p.long / 2 > 0));
      p.ends = [-1, 1].map((q) => ({ ...on(p, q) }));
    }
    // Neighbours hold on to each other with a thread that gets thinner as they part.
    for (let i = 1; i < n; i++) {
      const l = pieces[i - 1], r = pieces[i], f = Math.max(l.bead.f, r.bead.f);
      const gap = Math.hypot(l.ends[1].x - r.ends[0].x, l.ends[1].y - r.ends[0].y);
      l.join[1] = r.join[0] = f >= WHOLE ? 0 : l.lump === r.lump ? 1 - smooth(0.46, 0.68, f) : drip ? 0 : (1 - smooth(0, thick * 4, gap)) * (1 - smooth(0.3, 0.42, f));
    }

    // ---- the rings, from the end that came out first to the tube
    let i = 0;
    const ring = (x: number, y: number, r: number) => ((cx[i] = x), (cy[i] = y), (cr[i++] = r));
    pieces.forEach((p, k) => {
      if (!p.seen) {
        const at = p.bead.f > 0 ? on(p, 0) : { x: wx[0], y: wy[0] };
        for (let j = 0; j < RINGS; j++) ring(at.x, at.y, 0);
        return;
      }
      const { x, y } = on(p, 0);
      const half = (side: 0 | 1, j: number) => {
        const join = p.join[side], end = p.ends[side];
        const other = join > 0 ? pieces[k + (side ? 1 : -1)] : p;
        const meet = other.ends[side ? 0 : 1];
        // they meet halfway, until the thread between them snaps
        const hold = join > 0 ? smooth(0, 0.16, join) / 2 : 0;
        const dx = (meet.x - end.x) * hold, dy = (meet.y - end.y) * hold;
        const more = Math.hypot(dx, dy), all = Math.hypot(end.x - x, end.y - y) + more || 1;
        const soft = smooth(0, 0.3, join);
        const reach = Math.min(all, mix(p.r, p.r * 1.7, soft) + more);
        const d = j > CAP ? all : reach * EDGE[j]; // from the end
        const thread = more * (1 - soft); // as thin as it gets, all the way
        const q = 1 - d / all, t = clamp((d - thread) / (reach - thread));
        const at = on(p, side ? q : -q);
        const neck = join > 0 ? ((p.r + other.r) / 2) * join ** 1.3 : 0;
        let r = mix(neck, p.r, mix(Math.sqrt(1 - (1 - t) ** 2), t * t * (3 - 2 * t), soft));
        if (!drip && p.bead.f <= 0) r *= mix(0.72, 1, smooth(-4, 26, p.s - ((side ? q : -q) * p.long) / 2)); // it swells once it is out
        ring(at.x + dx * q ** 3, at.y + dy * q ** 3, r);
      };
      for (let j = 0; j <= CAP; j++) half(0, j);
      ring(x, y, p.r * (drip || p.bead.f > 0 ? 1 : mix(0.72, 1, smooth(-4, 26, p.s))));
      for (let j = CAP; j >= 0; j--) half(1, j);
    });

    // Where it is pulled it bends softly.
    for (let pass = 0; pass < 4; pass++)
      for (let j = 1, px = cx[0], py = cy[0]; j < i - 1; j++) {
        const p = pieces[Math.floor(j / RINGS)], at = j % RINGS, x = cx[j], y = cy[j];
        const held = at === 0 ? p.join[0] : at === RINGS - 1 ? p.join[1] : 1;
        const moving = Math.max(p.bead.f, p.join[0] && pieces[Math.floor(j / RINGS) - 1].bead.f, p.join[1] && pieces[Math.floor(j / RINGS) + 1].bead.f);
        const soft = 0.5 * smooth(0.16, 0.4, held) * smooth(0, 0.05, moving) * (1 - smooth(0.4, 0.55, moving));
        if (soft) (cx[j] = mix(x, (px + cx[j + 1]) / 2, soft)), (cy[j] = mix(y, (py + cy[j + 1]) / 2, soft));
        (px = x), (py = y);
      }

    // ---- and the skin over them
    const pos = list(rope.geometry, "position"), nor = list(rope.geometry, "normal"), col = list(rope.geometry, "color");
    const upos = list(under.geometry, "position"), ucol = list(under.geometry, "color");
    const count = i;
    let v3 = 0, u = 0, a = 0;
    for (let j = 0; j < count; j++) {
      const p = pieces[Math.floor(j / RINGS)], f = p.bead.f;
      const plain = smooth(0.36, 0.7, f);
      const along = (j % RINGS) / (RINGS - 1) - 0.5;
      const twist = 0.05 * Math.sin((p.m + along * p.long) * 0.016);
      // its direction, from rings a little further on: right next to it they are too close to tell
      const b = ringFrom(j, -1, 5), e = ringFrom(j, 1, 5);
      let tx = cx[e] - cx[b], ty = cy[e] - cy[b];
      const ds = Math.hypot(tx, ty);
      if (ds < 0.01) (tx = 1), (ty = 0);
      else (tx /= ds), (ty /= ds);
      const b1 = ringFrom(j, -1, 0.4), e1 = ringFrom(j, 1, 0.4);
      const slope = Math.max(-6, Math.min(6, (cr[e1] - cr[b1]) / (Math.hypot(cx[e1] - cx[b1], cy[e1] - cy[b1]) || 1)));
      const back = tx < 0 ? -1 : 1;
      const [ux, uy] = [-ty * back, tx * back]; // upwards on the rope
      // In a tight bend the inside has less room than the outside.
      const bend = b < j && j < e ? turnOf(b, j, e) : 0;
      for (const [turn, dye] of ROUND) {
        const angle = (turn > 0 && turn < 1 ? turn + twist : turn) * Math.PI;
        const co = Math.cos(angle), si = Math.sin(angle);
        const ry = co * bend > 0 ? Math.min(cr[j] * p.tall, 0.92 / Math.abs(bend)) : cr[j] * p.tall, rz = cr[j];
        const flat = 1 - rz * si * near;
        pos[v3] = (cx[j] + ux * co * ry) * flat, pos[v3 + 1] = (cy[j] + uy * co * ry) * flat, pos[v3 + 2] = rz * si;
        v.set(ux * co - tx * slope, uy * co - ty * slope, si).normalize().toArray(nor, v3);
        c.copy(dye === 1 ? dyeA : dye === 2 ? dyeB : own).lerp(own, dye ? plain : 0).multiplyScalar(mix(drip ? 0.74 : 0.86, 1, plain)).toArray(col, v3);
        v3 += 3;
      }
      const dark = (1 - smooth(0.5, 0.74, f)) * shade.opacity * (drip ? smooth(0.1, 0.3, f) : 1) * Math.min(1, cr[j] / (p.r * 0.6 || 1));
      for (const d of [1.95, 0.9, -0.9, -1.95]) {
        const far = Math.max(cr[j], 0.1) * d;
        upos[u] = cx[j] + ux * far + 4, upos[u + 1] = cy[j] + uy * far * p.tall - 8, upos[u + 2] = -3;
        u += 3;
        shade.color.toArray(ucol, a);
        ucol[a + 3] = Math.abs(d) < 1 ? dark : 0;
        a += 4;
      }
    }
    for (const [mesh, round] of [[rope, ROUND.length], [under, 4]] as const) mesh.geometry.setDrawRange(0, (count - 1) * (round - 1) * 6), sent(mesh.geometry);
  }

  return {
    group,
    sizeAt,
    /** `far`: how far from the camera. `words`: how well the words around it can be seen. */
    write(pose: Pose | null, paste: Paste | null, camera: PerspectiveCamera, w: number, h: number, far: number, side: number, words: number) {
      const pill = (pose ?? paste)?.pill;
      tube.visible = !!pose && pose.tube > 0;
      rope.visible = under.visible = !!paste?.beads.length && paste.beads.some((b) => b.f < WHOLE);
      if (!pill) return false;
      face(pill.getBoundingClientRect(), camera, w, h, far);
      own.copy(OWN[0]).lerp(OWN[1], side), dyeA.copy(STRIPE_A[0]).lerp(STRIPE_A[1], side), dyeB.copy(STRIPE_B[0]).lerp(STRIPE_B[1], side);
      const [pw, ph] = [pill.offsetWidth, pill.offsetHeight / 2];
      if (tube.visible) writeTube(pose!, pw, ph);
      if (rope.visible) {
        writeRope(paste!, pose, pw, ph);
        // On a narrow screen the sun is right behind the reader, and everything would shine.
        rope.material.roughness = paste!.drip ? 0.7 : 0.34;
      }
      for (const mesh of [tube, rope, under]) {
        mesh.material.opacity = words;
        if (mesh !== under) mesh.material.transparent = words < 1;
      }
      return tube.visible || rope.visible;
    },
    dispose() {
      for (const mesh of [tube, rope, under]) mesh.geometry.dispose(), mesh.material.dispose();
    },
  };
}
