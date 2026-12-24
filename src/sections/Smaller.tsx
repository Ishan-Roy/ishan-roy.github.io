import { smaller } from "@/content/site";
import type { FigureName } from "@/figures/all";
import { Figure } from "@/figures/Figure";
import { Say } from "@/translator/Say";

const DRAWN: Record<string, string> = {
  plot: "Bars on a board that answer the pointer",
  exploded: "The layers of an app window, pulled apart",
  casement: "A window with two sashes that swing open",
  slow: "Crates going through a gate one by one",
};

/** The projects that need no chapter of their own. */
export function Smaller() {
  return (
    <section className="smaller" id="smaller" data-chapter="smaller" aria-labelledby="smaller-title">
      <h2 id="smaller-title" className="title">
        <Say text={smaller.title} />
      </h2>
      <ul className="small">
        {smaller.projects.map((p) => (
          <li key={p.name}>
            <Figure name={p.figure as FigureName} label={DRAWN[p.figure]} />
            <div>
              <h3>{p.name}</h3>
              <p className="note">{p.when}</p>
              <p>
                <Say text={p.line} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
