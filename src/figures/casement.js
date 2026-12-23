/**
 * Casement: a window frame standing on its sill, with two sashes on hinges. Moving across swings them open towards the
 * viewer; the side nearer the pointer leads. The slider is how wide they can open.
 *
 * The pattern: two springs, one per sash. The frame stands upright, so its rings lie in the wall and are extruded out
 * of it; a sash is the same solid, turned about its hinge.
 */
import HL from "./kernel";

const { Cam, clamp, fit, hull, run, open, poly, proj, rrect, facing, prism, rings, solid, put, spring, stepS, disposer, mk, pointer, register } = HL;

const W = 40, H = 74, DEPTH = 5, REST = [0.5, 0.3];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let wide = value;
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-8, -W - 6, -5], [-8, W + 6, -5], [40, -W + 4, 0], [40, W - 4, 0], [-4, -W, H + 6], [-4, W, H + 6]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const VIEW = [0.612, 0.612, 0.5]; // towards the camera

  /** A plate standing on edge: u runs along `dir` on the ground, v is up, and it is `thick` deep towards its face. */
  function upright(ox, oy, a, u0, v0, u1, v1, r, b, thick) {
    const along = [Math.sin(a), Math.cos(a)], out = [Math.cos(a), -Math.sin(a)];
    const Q = (u, v, w) => P(ox + along[0] * u + out[0] * w, oy + along[1] * u + out[1] * w, v);
    const outer = rrect(u0, v0, u1, v1, r, 6), inner = rrect(u0 + b, v0 + b, u1 - b, v1 - b, Math.max(0.2, r - b), 6);
    const facesUs = out[0] * VIEW[0] + out[1] * VIEW[1] > 0;
    const near = facesUs ? thick : 0;
    const lit = (q) => (along[0] * VIEW[0] + along[1] * VIEW[1]) * q.nu + VIEW[2] * q.nv > 0;
    const ringOf = (ring, w) => ring.map((q) => Q(q.u, q.v, w));
    return { sil: poly(hull(ringOf(outer, 0).concat(ringOf(outer, thick)))), crease: open(run(inner, lit).map((q) => Q(q.u, q.v, near))), pane: (m) => poly(ringOf(rrect(u0 + m, v0 + m, u1 - m, v1 - m, 1, 5), near)) };
  }

  // the sill, the frame and the opening in it
  const [sr, si] = rings(-8, -W - 6, 9, W + 6, 3, 1.4);
  put(solid(g), prism(P, front, sr, si, -5, 0));
  const frame = upright(-6, 0, 0, -W, 0, W, H + 6, 2.4, 1.3, DEPTH);
  put(solid(g), frame);
  const hole = mk("path", {}, g), back = mk("path", { class: "nf lo" }, g);
  hole.setAttribute("d", frame.pane(6));
  back.setAttribute("d", poly(rrect(-W + 6, 6, W - 6, H, 1, 5).map((q) => P(-6, q.u * 0.97 + 1, q.v))));

  // far sash first: the hinge at -y is behind the one at +y
  const sashes = [-1, 1].map((side) => ({ side, s: solid(g), pane: mk("path", { class: "nf lo" }, g), bar: mk("path", { class: "nf lo" }, g), open: spring(side < 0 ? REST[0] : REST[1], { eps: 0.002 }) }));
  const LONG = W - 6.6;
  function draw() {
    sashes.forEach((h) => {
      const turn = h.open.x * 1.9, a = h.side < 0 ? turn : Math.PI - turn;
      const p = upright(-0.6, h.side * (W - 6), a, 0.4, 6.8, LONG, H - 0.8, 1.6, 1, h.side < 0 ? 2.4 : -2.4);
      put(h.s, p);
      h.pane.setAttribute("d", p.pane(4.4));
    });
  }

  const B = register(stage, (dt) => {
    let moving = false;
    sashes.forEach((h) => { if (stepS(h.open, dt)) moving = true; });
    draw();
    return moving;
  });
  bag.add(B.unregister);
  const mark = (side) => sashes.forEach((h) => h.s.sil.classList.toggle("hi", h.side === side));
  mark(-1);
  bag.add(pointer(stage, {
    move: (p) => {
      const t = clamp((p[0] - 90) / 220, 0, 1);
      const lead = p[1] < 165 ? -1 : 1;
      sashes.forEach((h) => { h.open.t = clamp(0.08 + t * (h.side === lead ? 1 : 0.62), 0, 1) * wide; });
      mark(lead);
      read.textContent = `open ${Math.round(sashes[lead < 0 ? 0 : 1].open.t * 109)}°`;
      B.wake();
    },
    leave: () => { sashes.forEach((h, i) => { h.open.t = REST[i]; }); mark(-1); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { wide = v; }, destroy: bag.dispose };
}

export default ({
  name: "casement",
  means: "A window with two sashes: move across it and they swing open, the one nearer the pointer leading.",
  rules: [3, 5, 6, 8],
  range: [0.55, 0.8, 1],
  tour: [[130, 120], [285, 130], [240, 220], null],
  mount,
});
