/**
 * Hourglass: two glass cones between two round plates on three posts. The pointer's place across the frame is how much
 * time has passed: the sand in the upper cone sinks and the heap below it grows. The slider is how much sand there is.
 *
 * The pattern: one spring for the time. The two bodies of sand share it, so what leaves one is what the other gains.
 */
import HL from "./kernel";

const { Cam, clamp, facing, fit, hull, open, run, ringAt, proj, prism, circ, solid, put, spring, stepS, disposer, mk, poly, seg, pointer, register } = HL;

const R = 25, NECK = 1.8, LOW = 5, MID = 38, HIGH = 71, REST = 0.3;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let sand = value;
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[-24, -24, -2], [24, 24, -2], [24, -24, 0], [-24, 24, 0], [-24, -24, 78], [24, 24, 78]], 200, 164);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const at = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));
  const POST = [[-26, -15], [26, -15], [0, 30]];
  const plate = [circ(34, 60), circ(31.4, 60)], leg = [circ(1.9, 18), circ(1.1, 18)];
  const cone = (r0, z0, r1, z1) => poly(hull(ringAt(P, circ(r0, 44), z0).concat(ringAt(P, circ(r1, 44), z1))));

  put(solid(g), prism(P, front, plate[0], plate[1], -2, LOW - 1));
  const stand = ([x, y]) => put(solid(g), prism(P, front, at(leg[0], x, y), at(leg[1], x, y), LOW - 1, HIGH + 1));
  stand(POST[0]); stand(POST[1]);

  // the lower glass, its heap, the falling grain, then the upper glass and what is left in it
  mk("path", { d: cone(R, LOW, NECK, MID), class: "lo" }, g);
  const heap = solid(g), grain = mk("path", { class: "nf dash" }, g);
  mk("path", { d: cone(NECK, MID, R, HIGH), class: "lo" }, g);
  const rest = solid(g);
  mk("path", { d: cone(R, LOW, NECK, MID), class: "nf sil" }, g);
  mk("path", { d: cone(NECK, MID, R, HIGH), class: "nf sil" }, g);
  mk("path", { d: open(ringAt(P, run(circ(R, 44), front), LOW)), class: "nf lo" }, g);
  stand(POST[2]);
  put(solid(g), prism(P, front, plate[0], plate[1], HIGH + 1, HIGH + 7));

  const time = spring(REST, { eps: 0.002 });
  const wide = (z) => NECK + ((R - NECK) * Math.abs(z - MID)) / (HIGH - MID) - 1.2; // the glass's inside at height z
  function draw() {
    const t = time.x, full = (HIGH - MID) * sand;
    // a cone's volume goes with the cube of its height, so equal sand leaves in equal time
    const left = Math.max(0.02, Math.cbrt(Math.max(0, 1 - t))) * full, top = MID + left;
    put(rest, { sil: cone(NECK - 0.6, MID, Math.max(NECK - 0.6, wide(top)), top), crease: open(ringAt(P, run(circ(Math.max(0.5, wide(top) - 1.6), 40), front), top)) });
    const high = full * 0.52 * Math.cbrt(Math.max(0.0001, t)), foot = R - 2.4 - (1 - Math.cbrt(Math.max(0.0001, t))) * 7;
    put(heap, { sil: cone(foot, LOW + 0.6, Math.max(0.6, foot * 0.12), LOW + 0.6 + high), crease: open(ringAt(P, run(circ(foot * 0.56, 40), front), LOW + 0.6 + high * 0.5)) });
    grain.setAttribute("d", t < 0.985 ? seg(P(0, 0, MID), P(0, 0, LOW + 1 + high)) : "");
  }

  const B = register(stage, (dt) => { const moving = stepS(time, dt); draw(); return moving; });
  bag.add(B.unregister);
  const mark = (late) => { rest.sil.classList.toggle("hi", !late); heap.sil.classList.toggle("hi", late); };
  mark(false);
  bag.add(pointer(stage, {
    move: (p) => {
      time.t = clamp((p[0] - 110) / 180, 0, 1);
      mark(time.t > 0.5);
      const left = Math.round((1 - time.t) * 300);
      read.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`;
      B.wake();
    },
    leave: () => { time.t = REST; mark(false); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { sand = v; B.wake(); }, destroy: bag.dispose };
}

export default ({
  name: "hourglass",
  means: "An hourglass: move across it and the sand runs from the upper glass into a heap below.",
  rules: [3, 4, 5, 8],
  range: [0.62, 0.8, 0.92],
  tour: [[120, 150], [205, 160], [285, 150], null],
  mount,
});
