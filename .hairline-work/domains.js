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
