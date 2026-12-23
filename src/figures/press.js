/**
 * Press: a photo lying in a screw press. The photo is a block of sheets with a hill and a sun on top; the plate above
 * it follows the pointer's height, and the lower it comes the closer the sheets lie. The slider is how far it can press.
 *
 * The pattern: one spring for the plate. Everything else is measured from it, so nothing can pass through anything.
 */
import HL from "./kernel";

const { Cam, clamp, facing, fit, proj, prism, rings, circ, solid, put, spring, stepS, disposer, mk, poly, ringAt, rrect, pointer, register } = HL;

const N = 4, TH = 2.6, BASE = 5, LOOSE = 5, REST = 0.86, LIFT = 27;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;
  const C = Cam(45, 0.5, 2.15);
  const topAt = (open) => BASE + N * TH + (N - 1) * LOOSE * open + 7 + 3;
  fit(C, [[-40, -32, -4], [40, 32, -4], [40, -32, 0], [-40, 32, 0], [-34, 24, 74], [34, -24, 74], [0, 0, topAt(1) + LIFT + 22]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [br, bi] = rings(-40, -32, 40, 32, 7, 2);
  put(solid(g), prism(P, front, br, bi, -4, BASE));
  const at = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));
  const post = [circ(2.6, 20), circ(1.6, 20)];
  const stand = (x, y) => { const s = solid(g); put(s, prism(P, front, at(post[0], x, y), at(post[1], x, y), BASE, 66)); return s; };
  // left and right of the photo as you see it, so neither stands in front of it
  stand(-34, 24);
  stand(34, -24);

  const [sr, si] = rings(-24, -19, 24, 19, 3, 1.4);
  const sheets = Array.from({ length: N }, () => solid(g));
  // the picture on the top sheet: a border, a hill and a sun
  const art = mk("g", {}, g);
  const border = mk("path", { class: "nf lo" }, art), hill = mk("path", { class: "nf" }, art), sun = mk("path", { class: "nf" }, art);
  const HILL = [[-20, 15], [-20, 6], [-9, -6], [-1, 3], [7, -3], [20, 9], [20, 15]];

  const [pr, pi] = rings(-29, -23, 29, 23, 5, 2);
  const plate = solid(g), screw = solid(g), wheel = solid(g);
  const rod = [circ(3, 24), circ(1.8, 24)], disc = [circ(13, 44), circ(10.5, 44)];

  const press = spring(REST, { eps: 0.002 });
  function draw() {
    const gap = LOOSE * press.x;
    sheets.forEach((s, i) => put(s, prism(P, front, sr, si, BASE + 1 + i * (TH + gap), BASE + 1 + i * (TH + gap) + TH)));
    const top = BASE + 1 + (N - 1) * (TH + gap) + TH;
    border.setAttribute("d", poly(ringAt(P, rrect(-20.5, -15.5, 20.5, 15.5, 1.5, 5), top)));
    hill.setAttribute("d", poly(HILL.map(([x, y]) => P(x, y, top))));
    sun.setAttribute("d", poly(ringAt(P, at(circ(3.4, 24), 11, -9), top)));
    const z = top + 1.5 + press.x * LIFT;
    put(plate, prism(P, front, pr, pi, z, z + 4));
    put(screw, prism(P, front, rod[0], rod[1], z + 4, z + 25));
    put(wheel, prism(P, front, disc[0], disc[1], z + 25, z + 28.5));
  }

  const B = register(stage, (dt) => { const moving = stepS(press, dt); draw(); return moving; });
  bag.add(B.unregister);
  const mark = (on) => { plate.sil.classList.toggle("hi", on); [hill, sun].forEach((m) => m.classList.toggle("hi", !on)); };
  mark(false);
  bag.add(pointer(stage, {
    move: (p) => {
      press.t = 1 - clamp((p[1] - 70) / 170, 0, 1) * reach;
      mark(true);
      read.textContent = `${Math.round((0.18 + 0.82 * press.t) * 100)}% size`;
      B.wake();
    },
    leave: () => { press.t = REST; mark(false); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; }, destroy: bag.dispose };
}

export default ({
  name: "press",
  means: "A photo in a press: bring the pointer down and the plate squeezes its sheets together.",
  rules: [3, 5, 6, 8],
  range: [0.7, 0.92, 1],
  tour: [[200, 90], [210, 235], [190, 150], null],
  mount,
});
