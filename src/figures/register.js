/**
 * Register: an attendance board with four people and five days. A raised key is
 * a day someone came in. At rest the bright edge marks today's column; point at
 * a row and that person's week rises, spreading out from the day under the
 * pointer. The slider is the stagger.
 *
 * The pattern: one of many, on tweens. The row and day come from the ground
 * plane and fixed positions, so a rising key cannot flip the choice.
 */
import HL from "./kernel";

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

export default ({
  name: "register",
  means: "An attendance board: point at a row and that person's week rises out of it.",
  rules: [1, 2, 4, 8],
  range: [0, 40, 80],
  tour: [[140, 130], [200, 170], [260, 210], null],
  mount,
});
