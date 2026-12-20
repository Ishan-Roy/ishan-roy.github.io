/**
 * Signpost: a post with six fingerpost arms in an uneven fan. The arm under the
 * pointer swings round to point straight at you and takes the bright edge; the
 * arms above and below it swing away in turn, staggered outwards. Each arm is
 * numbered by dots along its top. The slider is the stagger, in ms.
 *
 * The pattern: discrete items on tweens. The hit test reads the arms' resting
 * segments, which never move, so a swinging arm cannot flip the choice.
 */
const {
  Cam, clamp, facing, fillet, fit, lerp, poly, proj, prism, rad, reflect, rrect, solid, put,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const N = 6, L = 54, AW = 9, TIP = 11, AT = 2.4, GAP = 10, Z0 = 16, POSTH = 84;
const REST = [-58, 122, -36, 144, -14, 166], FACE = 45, SPREAD = 22, LIM = [-90, 210];

/** A ring of samples {u, v, nu, nv} from a closed polygon, with outward normals. */
function ring(pts) {
  const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  return pts.map((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1;
    const s = area > 0 ? 1 : -1;
    return { u: p[0], v: p[1], nu: s * dy / m, nv: -s * dx / m };
  });
}
/** The arm's outline and its crease, as rings: a fingerpost with a pointed end, every corner rounded. */
function armRings() {
  const o = fillet([[3, -AW / 2], [L - TIP, -AW / 2], [L, 0], [L - TIP, AW / 2], [3, AW / 2]], [1.4, 1.2, 1.4, 1.2, 1.4], 4);
  const i = fillet([[4.4, -AW / 2 + 1.5], [L - TIP - 0.5, -AW / 2 + 1.5], [L - 3.2, 0], [L - TIP - 0.5, AW / 2 - 1.5], [4.4, AW / 2 - 1.5]], [1, 1, 1, 1, 1], 4);
  return [ring(o), ring(i)];
}
/** The same ring turned by th degrees about the post. */
const turn = (r, th) => { const c = Math.cos(rad(th)), s = Math.sin(rad(th)); return r.map((q) => ({ u: q.u * c - q.v * s, v: q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c })); };

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // fitted to every angle each arm can reach, at its own height, so nothing leaves the frame in any pose
  const C = Cam(45, 0.5, 2.9);
  const rt = (th, z) => [L * Math.cos(rad(th)), L * Math.sin(rad(th)), z];
  const reach = [[0, 0, 0], [0, 0, POSTH + 3], [-16, -16, 0], [16, 16, 0], [16, -16, 0], [-16, 16, 0]];
  REST.forEach((r, i) => {
    const z = Z0 + (N - 1 - i) * GAP;
    const lo = Math.max(LIM[0], Math.min(r - SPREAD, FACE)), hi = Math.min(LIM[1], Math.max(r + SPREAD, FACE));
    for (let th = lo; th <= hi; th += 6) reach.push(rt(th, z), rt(th, z + AT));
    reach.push(rt(lo, z), rt(hi, z), rt(lo, z + AT), rt(hi, z + AT));
  });
  fit(C, reach, 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // foot and post: the quiet part, drawn first
  const foot = rrect(-16, -16, 16, 16, 7, 8), footIn = rrect(-14.2, -14.2, 14.2, 14.2, 5.2, 8);
  const post = rrect(-4.5, -4.5, 4.5, 4.5, 2.6, 6), postIn = rrect(-3.2, -3.2, 3.2, 3.2, 1.4, 6);
  reflect(svg, g, P, front, foot, 0, 12);
  put(solid(g), prism(P, front, foot, footIn, 0, 3.4));
  put(solid(g), prism(P, front, post, postIn, 3.4, POSTH));
  const cap = solid(g); put(cap, prism(P, front, rrect(-6.4, -6.4, 6.4, 6.4, 3.2, 6), rrect(-5, -5, 5, 5, 1.8, 6), POSTH, POSTH + 3));

  // arms: arm 0 is the top one; painted from the lowest up so a higher arm covers a lower one
  const [outer, inner] = armRings(), arms = [];
  for (let i = 0; i < N; i++) {
    const s = solid(g), z = Z0 + (N - 1 - i) * GAP;
    const dots = []; for (let k = 0; k <= i; k++) dots.push(mk("circle", { r: 1, class: "dot off" }, g));
    arms[N - 1 - i] = { i, z, s, dots, a: tween(REST[i]) };
  }
  arms.forEach((m) => g.append(m.s.g, ...m.dots));   // lowest first

  const tipAt = (th, z) => P(L * Math.cos(rad(th)), L * Math.sin(rad(th)), z);
  function draw(m, th) {
    put(m.s, prism(P, front, turn(outer, th), turn(inner, th), m.z, m.z + AT));
    const c = Math.cos(rad(th)), s = Math.sin(rad(th));
    m.dots.forEach((d, k) => place(d, P((17 + k * 6) * c, (17 + k * 6) * s, m.z + AT)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    arms.forEach((m) => { draw(m, tval(m.a, now)); if (!tdone(m.a, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // hit test: the nearest RESTING arm segment, post to tip. It never moves.
  const segs = REST.map((th, i) => [P(0, 0, Z0 + (N - 1 - i) * GAP + AT), tipAt(th, Z0 + (N - 1 - i) * GAP + AT)]);
  function hit([x, y]) {
    let best = -1, bd = 13;
    segs.forEach(([a, b], i) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      const d = Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy));
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }

  let act = -2;
  const mark = (a) => arms.forEach((m) => {
    const on = m.i === (a < 0 ? 0 : a);
    m.s.sil.classList.toggle("hi", on);
    m.dots.forEach((d) => d.setAttribute("class", "dot " + (a >= 0 && on ? "m" : "off")));
  });
  /** Points arm a at you (-1 puts them all back); the swing spreads out from the arm chosen, or the one let go. */
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    arms.forEach((m) => {
      const th = a < 0 ? REST[m.i] : m.i === a ? FACE : clamp(REST[m.i] + Math.sign(m.i - a) * SPREAD, LIM[0], LIM[1]);
      tset(m.a, th, now, Math.abs(m.i - Math.max(from, 0)) * stag);
    });
    mark(a);
    read.textContent = a < 0 ? "rest" : "0" + (a + 1);
    B.wake();
  }
  mark(-1); act = -1;
  arms.forEach((m) => draw(m, REST[m.i]));

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose, point: (a) => setActive(a) };
}

hairline({
  name: "signpost",
  means: "A signpost with six arms: the one under the pointer swings round to face you, and its neighbours swing away in turn.",
  rules: [1, 2, 8, 10],
  range: [0, 40, 90],
  tour: [[260, 130], [140, 118], [210, 190], null],
  mount,
});
