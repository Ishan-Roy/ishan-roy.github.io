import { persona } from "@/content/site";
import { pointAt, pointer, useStage } from "@/scene/stage";
import { Say } from "@/translator/Say";
import { Chapter, Steps } from "./Chapter";

const COLOURS = ["#6f4329", "#e2bd92", "#679080", "#7db8f6", "#1746d1"];

/** PersonaMap: a loose crowd sorts itself into groups that are alike. */
export function Persona() {
  const { step, index } = useStage();
  const pointed = step === "scatter" || step === "alike" ? index : -1;
  // The same button works before and after the blocks have gathered.
  const now = () => (Number(document.querySelector<HTMLElement>('[data-chapter="persona"]')?.dataset.step) > 1 ? "alike" : "scatter");
  return (
    <Chapter name="persona" id="msc" role={persona.role} title={persona.title} line={persona.line} skills={persona.skills}>
      <Steps list={persona.steps} />
      <p className="note">
        <Say text={persona.hint} />
      </p>
      <ul className="pick pick--colours">
        {persona.groups.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              data-on={pointed === i || undefined}
              onPointerEnter={(e) => pointer(now(), i).onPointerEnter(e)}
              onPointerLeave={(e) => e.pointerType === "mouse" && pointAt(now(), -1)}
              onFocus={(e) => pointer(now(), i).onFocus(e)}
              onBlur={() => pointAt(now(), -1)}
              onClick={(e) => pointer(now(), i).onClick(e)}
            >
              <span className="swatch" style={{ background: COLOURS[i] }} />
              {name}
            </button>
          </li>
        ))}
      </ul>
      <p className="note">{persona.note}</p>
    </Chapter>
  );
}
