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
