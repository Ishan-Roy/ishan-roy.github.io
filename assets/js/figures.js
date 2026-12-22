/* Hairline figures: domains, personas, lungs, register. Sources in .hairline-work; needs signpost.js (the engine) first. */
if (window.HL) {
(function () {
/**
 * Domains: one block of software that parts into two macro-domains, then into
 * seven domains. Where the pointer is across the frame picks the level, and the
 * bright edge marks one unit at that level: the whole block, one half, or one
 * domain. Each domain carries its number as dots. When the halves close up, one
 * outline goes round them and the domains are left as faint seams inside it.
 * The slider is the stagger.
 *
 * The pattern: discrete states on tweens, staggered out from the pointer. The
 * level comes from fixed screen bands and the unit from the ground plane, so a
 * moving piece cannot flip the choice.
 */
const {
  Cam, facing, fit, poly, proj, prism, ringAt, rings, rrect, unproj, solid, put,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

const GAP = 11, SPREAD = 0.34, H0 = 20;
// [x0, y0, x1, y1, which half, its own height]
const PIECES = [
  [-50, -36, -6, -6, 0, 17], [-50, -6, -28, 36, 0, 31], [-28, -6, -6, 36, 0, 12],
  [-6, -36, 30, 2, 1, 27], [30, -36, 50, 2, 1, 11], [-6, 2, 18, 36, 1, 16], [18, 2, 50, 36, 1, 23],
];
const HALF = [[-28, 0], [22, 0]];

/** Where piece p sits at a level: 0 one block, 1 two halves, 2 seven domains. Halfway values are the rest. */
function pose([x0, y0, x1, y1, m, h], level) {
  const side = m ? 1 : -1, split = Math.min(level, 1), fine = Math.max(level - 1, 0);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [
    side * (GAP * split + 3 * fine) + (cx - HALF[m][0]) * SPREAD * fine,
    (cy - HALF[m][1]) * SPREAD * fine,
    H0 + (h - H0) * fine,
  ];
}
const REST = 1.55, REST_UNIT = 6;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 2.12);
  const reach = [];
  PIECES.forEach((p) => {
    for (const level of [0, 2]) {
      const [dx, dy, h] = pose(p, level);
      for (const x of [p[0], p[2]]) for (const y of [p[1], p[3]]) reach.push([x + dx, y + dy, 0], [x + dx, y + dy, h]);
    }
  });
  fit(C, reach, 200, 164);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // where the single block stood
  mk("path", { d: poly(ringAt(P, rrect(-50, -36, 50, 36, 4, 6), 0)), class: "nf lo dash" }, g);

  const pieces = PIECES.map((p, i) => {
    const [dx, dy, h] = pose(p, REST);
    return { p, i, x: tween(dx), y: tween(dy), h: tween(h) };
  });
  // back to front, decided once: the pieces never cross, so the order holds in every pose
  const behind = (a, b) => (a[2] <= b[0] + 0.5 && a[1] < b[3]) || (a[3] <= b[1] + 0.5 && a[0] < b[2]);
  const order = [], left = pieces.slice();
  while (left.length) {
    const i = left.findIndex((q) => !left.some((o) => o !== q && behind(o.p, q.p)));
    order.push(left.splice(Math.max(i, 0), 1)[0]);
  }
  order.forEach((q) => {
    q.s = solid(g);
    q.dots = []; for (let k = 0; k <= q.i; k++) q.dots.push(mk("circle", { r: 1.1, class: "dot off" }, q.s.g));
  });

  // the outline of the whole block, shown only while the pieces are closed up
  const whole = solid(g);
  whole.sil.setAttribute("class", "nf sil hi");
  const [wr, wi] = rings(-49.5, -35.5, 49.5, 35.5, 3.4, 1.3);
  const closed = prism(P, front, wr, wi, 0, H0), open = { sil: "", crease: "" };
  let shut = false, lit = (q) => q.i === REST_UNIT;
  const paint = () => pieces.forEach((q) => {
    const on = !shut && lit(q);
    q.s.sil.setAttribute("class", shut ? "lo" : on ? "sil hi" : "sil");
    q.dots.forEach((d) => d.setAttribute("class", "dot " + (on ? "m" : "off")));
  });
  const mark = (on) => { lit = on; paint(); };

  function draw(q, now) {
    const [x0, y0, x1, y1] = q.p, dx = tval(q.x, now), dy = tval(q.y, now), h = tval(q.h, now);
    const [ring, inner] = rings(x0 + dx + 0.5, y0 + dy + 0.5, x1 + dx - 0.5, y1 + dy - 0.5, 3.4, 1.3);
    const paths = prism(P, front, ring, inner, 0, h);
    put(q.s, shut ? { sil: paths.sil, crease: "" } : paths);
    const cx = (x0 + x1) / 2 + dx, cy = (y0 + y1) / 2 + dy, n = q.dots.length;
    const cols = Math.min(n, 4), rows = Math.ceil(n / 4);
    q.dots.forEach((d, k) => place(d, P(cx + ((k % 4) - (cols - 1) / 2) * 4.2, cy + (Math.floor(k / 4) - (rows - 1) / 2) * 4.2, h)));
  }

  const B = register(stage, (_dt, now) => {
    const now0 = pieces.every((q) => Math.abs(tval(q.x, now)) < 0.7 && Math.abs(tval(q.y, now)) < 0.7 && Math.abs(tval(q.h, now) - H0) < 0.7);
    if (now0 !== shut) { shut = now0; put(whole, shut ? closed : open); paint(); }
    let moving = false;
    pieces.forEach((q) => { draw(q, now); if (!tdone(q.x, now) || !tdone(q.y, now) || !tdone(q.h, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);
  paint();

  let level = REST, unit = -1;
  /** Takes the block to a level, the move spreading out from the ground point under the pointer. */
  function go(next, at) {
    if (next !== level) {
      level = next;
      const now = performance.now();
      const ranked = pieces.slice().sort((a, b) => dist(a, at) - dist(b, at));
      ranked.forEach((q, rank) => {
        const [dx, dy, h] = pose(q.p, level);
        tset(q.x, dx, now, rank * stag); tset(q.y, dy, now, rank * stag); tset(q.h, h, now, rank * stag);
      });
      B.wake();
    }
  }
  function dist(q, at) {
    const [dx, dy] = pose(q.p, 2);
    return Math.hypot((q.p[0] + q.p[2]) / 2 + dx - at[0], (q.p[1] + q.p[3]) / 2 + dy - at[1]);
  }
  function move(pt) {
    const next = pt[0] < 160 ? 0 : pt[0] < 240 ? 1 : 2;
    const at = unproj(C, pt[0], pt[1], H0);
    go(next, at);
    let u = 0;
    if (next === 1) u = at[0] < -3 ? 0 : 1;
    if (next === 2) u = pieces.reduce((a, b) => (dist(b, at) < dist(a, at) ? b : a)).i;
    const key = next * 10 + u;
    if (key === unit) return;
    unit = key;
    mark((q) => next === 0 || (next === 1 ? q.p[4] === u : q.i === u));
    read.textContent = next === 0 ? "1 system" : next === 1 ? `macro ${u + 1} of 2` : `domain ${u + 1} of 7`;
    B.wake();
  }
  function leave() {
    unit = -1;
    go(REST, [0, 0]);
    mark((q) => q.i === REST_UNIT);
    read.textContent = "rest";
    B.wake();
  }

  bag.add(pointer(stage, { move, leave }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "domains",
  means: "One block of software parts into two macro-domains, then seven domains, as the pointer crosses it.",
  rules: [2, 5, 8, 9],
  range: [0, 35, 70],
  tour: [[110, 180], [200, 150], [300, 170], null],
  mount,
});

})();
(function () {
/**
 * Personas: a board of twenty pegs, scattered. The pointer picks a corner and
 * the pegs that belong there gather into a tight ring, spreading out from the
 * pointer, while the others drift back. A ring on the board marks the group.
 * The slider is the stagger.
 *
 * The pattern: one of many, on tweens. The corner comes from the ground plane
 * and four fixed centres, so a moving peg cannot flip the choice.
 */
const {
  Cam, facing, fit, poly, proj, prism, ringAt, rings, rrect, circ, unproj, solid, put,
  tdone, tset, tval, tween, disposer, mk, pointer, register,
} = HL;

const CENTRES = [[-30, -22], [30, -22], [-30, 22], [30, 22]];
// loose home positions, five to a quarter of the board; a peg's group is its quarter
const HOME = [
  [-48, -35], [-27, -38], [-10, -25], [-43, -16], [-18, -7],
  [9, -37], [28, -27], [48, -36], [14, -12], [45, -8],
  [-47, 9], [-22, 15], [-40, 34], [-7, 29], [-17, 39],
  [8, 9], [33, 7], [49, 22], [14, 33], [37, 37],
];
const GROUP = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3];
const REST = 0.12, AWAY = 0, TOP = 4, LIT = 18;

/** Where peg i stands when its group has gathered this far: 0 scattered, 1 in the ring. */
function spot(i, t) {
  const g = GROUP[i], n = GROUP.slice(0, i).filter((q) => q === g).length, a = (n / 5) * Math.PI * 2 - 0.6;
  const x = CENTRES[g][0] + 10 * Math.cos(a), y = CENTRES[g][1] + 10 * Math.sin(a);
  return [HOME[i][0] + (x - HOME[i][0]) * t, HOME[i][1] + (y - HOME[i][1]) * t];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 2.42);
  fit(C, [[-58, -46, -4], [58, 46, -4], [58, -46, 0], [-58, 46, 0], [-52, -40, TOP + 22]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [br, bi] = rings(-57, -45, 57, 45, 10, 2);
  put(solid(g), prism(P, front, br, bi, -4, TOP));
  const zones = CENTRES.map(([cx, cy]) => mk("path", { d: poly(ringAt(P, rrect(cx - 16, cy - 16, cx + 16, cy + 16, 16, 12), TOP)), class: "nf lo dash" }, g));

  const body = circ(3.9, 28), bodyIn = circ(2.6, 28), head = circ(2.9, 28), headIn = circ(1.8, 28);
  const at = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));

  const layer = mk("g", {}, g);
  const pegs = HOME.map((_, i) => {
    const [x, y] = spot(i, REST);
    const node = mk("g", {}, layer);
    return { i, node, body: solid(node), head: solid(node), x: tween(x), y: tween(y) };
  });

  function draw(q, now) {
    const x = tval(q.x, now), y = tval(q.y, now);
    put(q.body, prism(P, front, at(body, x, y), at(bodyIn, x, y), TOP, TOP + 9));
    put(q.head, prism(P, front, at(head, x, y), at(headIn, x, y), TOP + 11, TOP + 16));
    q.depth = x + y;
  }
  let order = "";
  /** Back to front; only re-appends when the order has changed. */
  function sort() {
    const next = pegs.slice().sort((a, b) => a.depth - b.depth);
    const key = next.map((q) => q.i).join();
    if (key !== order) { order = key; next.forEach((q) => layer.appendChild(q.node)); }
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    pegs.forEach((q) => { draw(q, now); if (!tdone(q.x, now) || !tdone(q.y, now)) moving = true; });
    sort();
    return moving;
  });
  bag.add(B.unregister);

  const mark = (on) => pegs.forEach((q) => {
    q.body.sil.classList.toggle("hi", on(q));
    q.head.sil.classList.toggle("hi", on(q));
  });
  mark((q) => q.i === LIT);

  let act = -1;
  /** Gathers group a (-1 lets everyone drift back to rest), spreading out from the pointer. */
  function gather(a, from) {
    if (a === act) return;
    act = a;
    const now = performance.now();
    pegs.slice().sort((p, q) => dist(p, from) - dist(q, from)).forEach((q, rank) => {
      const [x, y] = spot(q.i, a < 0 ? REST : GROUP[q.i] === a ? 1 : AWAY);
      tset(q.x, x, now, rank * stag);
      tset(q.y, y, now, rank * stag);
    });
    mark(a < 0 ? (q) => q.i === LIT : (q) => GROUP[q.i] === a);
    zones.forEach((z, k) => z.setAttribute("class", k === a ? "nf hi" : "nf lo dash"));
    read.textContent = a < 0 ? "rest" : `group ${a + 1}`;
    B.wake();
  }
  const dist = (q, from) => Math.hypot(HOME[q.i][0] - from[0], HOME[q.i][1] - from[1]);

  function move(pt) {
    const w = unproj(C, pt[0], pt[1], TOP);
    const near = CENTRES.reduce((a, c, k) => (Math.hypot(c[0] - w[0], c[1] - w[1]) < Math.hypot(CENTRES[a][0] - w[0], CENTRES[a][1] - w[1]) ? k : a), 0);
    gather(near, w);
  }

  bag.add(pointer(stage, { move, leave: () => gather(-1, [0, 0]) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "personas",
  means: "A board of scattered pegs: point at a corner and the pegs that belong there gather into one group.",
  rules: [1, 2, 5, 8],
  range: [0, 18, 36],
  tour: [[120, 170], [200, 120], [280, 175], null],
  mount,
});

})();
(function () {
/**
 * Lungs: a pair of lungs built as slices, floating above a phone, as in an AR
 * anatomy lesson. The pointer's height picks a layer, which gets the bright
 * edge and opens a gap above itself; moving across opens all the layers. The
 * slider is how far they can open.
 *
 * The pattern: scrub and pick. A spring for the continuous opening, tweens for
 * the chosen layer, and a hit test on fixed screen bands at the resting layers.
 */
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

hairline({
  name: "lungs",
  means: "A pair of lungs built in slices above a phone: pick a layer by height, and move across to open them.",
  rules: [1, 4, 8, 10],
  range: [3, 6, 9],
  tour: [[140, 200], [260, 150], [280, 95], null],
  mount,
});

})();
(function () {
/**
 * Register: an attendance board with four people and five days. A raised key is
 * a day someone came in. At rest the bright edge marks today's column; point at
 * a row and that person's week rises, spreading out from the day under the
 * pointer. The slider is the stagger.
 *
 * The pattern: one of many, on tweens. The row and day come from the ground
 * plane and fixed positions, so a rising key cannot flip the choice.
 */
const {
  Cam, facing, fit, proj, prism, rings, circ, unproj, solid, put,
  tdone, tset, tval, tween, disposer, mk, place, pointer, register,
} = HL;

// rows are people, columns are days; 1 is a day they came in
const DAYS = [
  [1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 1, 0, 1],
];
const STEP = 19, KEY = 15, HERE = 9, OUT = 1.6, UP = 24, LOW = 3, TOP = 4;
const colX = (d) => -28 + d * STEP, rowY = (p) => -28.5 + p * STEP;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 2.4);
  fit(C, [[-64, -44, -4], [62, 44, -4], [62, -44, 0], [-64, 44, 0], [-52, -30, TOP + UP + 2]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [br, bi] = rings(-62, -42, 60, 42, 9, 2);
  put(solid(g), prism(P, front, br, bi, -4, TOP));

  const items = [];
  DAYS.forEach((week, p) => {
    // the person: a peg with a head, their number in dots on top
    const x = -49, y = rowY(p);
    const at = (r) => circ(r, 32).map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));
    items.push({ p, d: -1, ring: at(7.6), inner: at(6), head: [at(5), at(3.6)], rest: 6, up: 14, dots: p + 1, x, y });
    week.forEach((came, d) => {
      const x0 = colX(d) - KEY / 2, y0 = rowY(p) - KEY / 2;
      const [ring, inner] = rings(x0, y0, x0 + KEY, y0 + KEY, 3.6, 1.2);
      items.push({ p, d, ring, inner, rest: came ? HERE : OUT, up: came ? UP : OUT, came, x: colX(d), y: rowY(p) });
    });
  });
  // painted back to front: by the far-to-near sum of where each one stands
  items.sort((a, b) => a.x + a.y - (b.x + b.y));
  items.forEach((it) => {
    it.s = solid(g);
    it.cap = it.head ? solid(g) : null;
    it.marks = [];
    for (let k = 0; k < (it.dots || 0); k++) it.marks.push(mk("circle", { r: 1.15, class: "dot off" }, it.cap.g));
    it.h = tween(it.rest);
  });

  function draw(it, now) {
    const h = tval(it.h, now);
    put(it.s, prism(P, front, it.ring, it.inner, TOP, TOP + h));
    if (!it.cap) return;
    put(it.cap, prism(P, front, it.head[0], it.head[1], TOP + h + 2, TOP + h + 9));
    const n = it.marks.length;
    it.marks.forEach((m, k) => place(m, P(it.x + (k - (n - 1) / 2) * 1.9, it.y - (k - (n - 1) / 2) * 1.9, TOP + h + 9)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    items.forEach((it) => { draw(it, now); if (!tdone(it.h, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  const today = (it) => it.d === 4;
  const mark = (on) => items.forEach((it) => {
    it.s.sil.classList.toggle("hi", on(it));
    it.cap?.sil.classList.toggle("hi", on(it));
    it.marks.forEach((m) => m.setAttribute("class", "dot " + (on(it) ? "m" : "off")));
  });
  mark(today);

  let act = -1;
  /** Raises person p's week (-1 lays the board back), spreading out from day `from`. */
  function pick(p, from) {
    if (p === act) return;
    act = p;
    const now = performance.now();
    const to = (it) => (p < 0 ? it.rest : it.p === p ? it.up : Math.min(it.rest, it.d < 0 ? it.rest : LOW));
    items.forEach((it) => tset(it.h, to(it), now, Math.abs(it.d - from) * stag));
    mark(p < 0 ? today : (it) => it.p === p && (it.d < 0 || it.came === 1));
    read.textContent = p < 0 ? "rest" : `person ${p + 1}, ${DAYS[p].filter(Boolean).length} days`;
    B.wake();
  }

  function move(pt) {
    const [wx, wy] = unproj(C, pt[0], pt[1], TOP + HERE);
    const p = Math.max(0, Math.min(3, Math.round((wy - rowY(0)) / STEP)));
    pick(p, Math.max(0, Math.min(4, Math.round((wx - colX(0)) / STEP))));
  }

  bag.add(pointer(stage, { move, leave: () => pick(-1, 4) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "register",
  means: "An attendance board: point at a row and that person's week rises out of it.",
  rules: [1, 2, 4, 8],
  range: [0, 40, 80],
  tour: [[140, 130], [200, 170], [260, 210], null],
  mount,
});

})();
}
