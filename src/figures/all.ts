/** Every line figure on the site: five from the Hairline package and five drawn for this page on the same engine. */
import { exploded, plot, relay, slow, terrain } from "@lucasmarkes/hairline";
import casement from "./casement";
import hourglass from "./hourglass";
import HL from "./kernel";
import lungs from "./lungs";
import press from "./press";
import register from "./register";

export type FigureName = "press" | "terrain" | "lungs" | "relay" | "register" | "hourglass" | "plot" | "exploded" | "casement" | "slow";
interface Handle {
  /** shows what the figure does, once */
  lap(): void;
  destroy(): void;
}

const packaged = { terrain, relay, plot, exploded, slow };
const drawn = { press, lungs, register, hourglass, casement };

export function mountFigure(name: FigureName, stage: HTMLElement, label: string, onRead: (text: string) => void): Handle {
  if (name in packaged) {
    const make = packaged[name as keyof typeof packaged];
    let timer = 0;
    const figure = make(stage, { label, onRead });
    return {
      lap() {
        figure.update({ play: true });
        timer = window.setTimeout(() => figure.update({ play: false }), 5200);
      },
      destroy() {
        clearTimeout(timer);
        figure.destroy();
      },
    };
  }
  const f = drawn[name as keyof typeof drawn];
  HL.inject(document);
  stage.setAttribute("data-hairline", f.name);
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", role: "img", "aria-label": label }, stage);
  let said = "rest";
  const read = {
    get textContent() {
      return said;
    },
    set textContent(v: string) {
      onRead((said = v));
    },
  };
  const figure = f.mount({ stage, svg, read }, f.range[1]);
  let tour: { stop(): void } | null = null;
  return {
    lap() {
      tour = HL.tour(stage, f.tour, (i) => i === f.tour.length - 1 && tour?.stop());
    },
    destroy() {
      tour?.stop();
      figure.destroy();
      svg.remove();
    },
  };
}
