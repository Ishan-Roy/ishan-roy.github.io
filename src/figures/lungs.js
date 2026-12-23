/**
 * Lungs: a pair of lungs built as slices, floating above a phone, as in an AR
 * anatomy lesson. The pointer's height picks a layer, which gets the bright
 * edge and opens a gap above itself; moving across opens all the layers. The
 * slider is how far they can open.
 *
 * The pattern: scrub and pick. A spring for the continuous opening, tweens for
 * the chosen layer, and a hit test on fixed screen bands at the resting layers.
 */
import HL from "./kernel";

const {
  Cam, clamp, facing, fit, hull, poly, proj, prism, rings, circ, solid, put, spring, stepS,
  tdone, tset, tval, tween, disposer, mk, flatDot, place, pointer, register,
} = HL;

const N = 7, TH = 4.6, Z0 = 18, REST_GAP = 1.4, EXTRA = 6, LIT = 3;
const R = [14.5, 17.5, 18, 16.5, 14, 11, 7], OUT = [1, 1.5, 1, 0, -1, -2.5, -4];
const SIDE = [-1, 1], FLAT = 0.45, D = Math.SQRT1_2;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let open = value;

  const C = Cam(45, 0.5, 2.05);
  const top = Z0 + N * (TH + 9) + EXTRA;
  fit(C, [[-28, -40, -4], [28, 40, -4], [28, -40, 0], [-28, 40, 0], [0, 0, top]], 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // the phone: body, screen, camera and home bar
  const [pr, pi] = rings(-26, -40, 26, 40, 9, 1.6);
  put(solid(g), prism(P, front, pr, pi, -4, 2));
  const [sr, si] = rings(-21, -32, 21, 31, 4, 1.2);
  mk("path", { d: prism(P, front, sr, si, 2, 2).sil, class: "nf lo" }, g);
  const cam = flatDot(g, C, 1.4, "dot off"); place(cam, P(0, -36, 2));
  mk("path", { d: poly([P(-7, 35.5, 2), P(7, 35.5, 2)]), class: "nf lo" }, g);
  // drop lines from each lung to the screen: it floats above the phone
  SIDE.forEach((s) => mk("path", { d: `M${P(14 * s, -14 * s, 2).join(" ")}L${P(14 * s, -14 * s, Z0).join(" ")}`, class: "nf lo dash" }, g));

  const at = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));
  // a lung's slice: a disc with its inner side cut flat, so the two face each other
  const cut = (r, limit, s) => circ(r, 40).map((q) => {
    const over = -limit - (q.u - q.v) * D * s;
    return over > 0 ? { u: q.u + over * D * s, v: q.v - over * D * s, nu: -D * s, nv: D * s } : q;
  });
  const RINGS = R.map((r) => SIDE.map((s) => [cut(r, r * FLAT, s), cut(r - 2, r * FLAT - 2, s)]));

  // the windpipe's two branches, drawn first so the upper slices cover their ends
  const pipes = mk("g", {}, g), branch = SIDE.map(() => mk("path", { class: "sil" }, pipes));
  const layers = [];
  for (let i = 0; i < N; i++) {
    const group = mk("g", {}, g);
    layers.push({ i, lobes: SIDE.map(() => solid(group)), lift: tween(0) });
  }
  const trunk = solid(g);
  const gap = spring(REST_GAP, { eps: 0.02 });

  const zOf = (i, now) => Z0 + i * (TH + gap.x) + tval(layers[i].lift, now);
  const trunkRing = circ(3.4, 24), trunkIn = circ(2.2, 24);

  function draw(now) {
    layers.forEach((l) => {
      const z = zOf(l.i, now);
      l.lobes.forEach((lobe, k) => {
        const off = SIDE[k] * (12 + OUT[l.i]) * 0.999, [ring, inner] = RINGS[l.i][k];
        put(lobe, prism(P, front, at(ring, off, -off), at(inner, off, -off), z, z + TH));
      });
    });
    const fork = zOf(4, now) + TH, end = zOf(2, now) + TH;
    branch.forEach((b, k) => {
      const e = SIDE[k] * 9;
      b.setAttribute("d", poly(hull(trunkRing.map((q) => P(q.u, q.v, fork + 4)).concat(trunkRing.map((q) => P(q.u * 0.8 + e, q.v * 0.8 - e, end))))));
    });
    put(trunk, prism(P, front, trunkRing, trunkIn, fork + 2, zOf(N - 1, now) + TH + 15));
  }

  const B = register(stage, (dt, now) => {
    let moving = stepS(gap, dt);
    layers.forEach((l) => { if (!tdone(l.lift, now)) moving = true; });
    draw(now);
    return moving;
  });
  bag.add(B.unregister);

  const mark = (a) => layers.forEach((l) => l.lobes.forEach((s) => s.sil.classList.toggle("hi", l.i === a)));
  mark(LIT);

  // fixed screen bands, one per resting layer
  const band = layers.map((l) => P(0, 0, Z0 + l.i * (TH + REST_GAP) + TH / 2)[1]);
  const hit = (y) => band.reduce((a, b, k) => (Math.abs(b - y) < Math.abs(band[a] - y) ? k : a), 0);

  let act = -1;
  function pick(a) {
    if (a === act) return;
    act = a;
    const now = performance.now();
    layers.forEach((l) => tset(l.lift, a >= 0 && l.i > a ? EXTRA : 0, now, Math.abs(l.i - Math.max(a, 0)) * 35));
    mark(a < 0 ? LIT : a);
    read.textContent = a < 0 ? "rest" : `layer ${a + 1} of ${N}`;
  }

  bag.add(pointer(stage, {
    move: (p) => {
      gap.t = REST_GAP + clamp((p[0] - 110) / 180, 0, 1) * (open - REST_GAP);
      pick(hit(p[1]));
      B.wake();
    },
    leave: () => { gap.t = REST_GAP; pick(-1); B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { open = v; }, destroy: bag.dispose };
}

export default ({
  name: "lungs",
  means: "A pair of lungs built in slices above a phone: pick a layer by height, and move across to open them.",
  rules: [1, 4, 8, 10],
  range: [3, 6, 9],
  tour: [[140, 200], [260, 150], [280, 95], null],
  mount,
});
