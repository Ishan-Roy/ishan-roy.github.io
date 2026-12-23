import { Fragment } from "react";
import { sides } from "@/content/site";
import type { FigureName } from "@/figures/all";
import { Figure } from "@/figures/Figure";
import { Say } from "@/translator/Say";

const DRAWN: Record<string, string> = {
  plot: "Bars on a board that answer the pointer",
  exploded: "The layers of an app window, pulled apart",
  casement: "A window with two sashes that swing open",
  slow: "Crates going through a gate one by one",
};

function Side({ side, name }: { side: typeof sides.forBusiness | typeof sides.forIt; name: "business" | "it" }) {
  return (
    <div className={`side side--${name}`}>
      <h3>{side.name}</h3>
      <ul className="side__services">
        {side.services.map((s) => (
          <li key={s.name}>
            <h4>{s.name}</h4>
            <p>{s.what}</p>
            <p className="side__proof">
              See{" "}
              {s.links.map(([href, text], i) => (
                <Fragment key={href}>
                  {i > 0 && (i === s.links.length - 1 ? " and " : ", ")}
                  <a href={href}>{text}</a>
                </Fragment>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <h4 id={name === "business" ? "tools" : undefined}>Tools</h4>
      <p className="side__tools">{side.tools.join(", ")}</p>
    </div>
  );
}

/** What I do, under the bank it belongs to. The columns cross over with the camera, so each stays under its own bank. */
export function Sides() {
  return (
    <section className="sides" id="build" data-chapter="sides" aria-labelledby="build-title">
      <h2 id="build-title" className="title">
        <Say text={sides.title} />
      </h2>
      <div className="sides__stage" data-stage aria-hidden="true" />
      <div className="sides__pair">
        <Side side={sides.forBusiness} name="business" />
        <Side side={sides.forIt} name="it" />
      </div>

      <h3 className="sides__more">
        <Say text={sides.more} />
      </h3>
      <ul className="small">
        {sides.projects.map((p) => (
          <li key={p.name}>
            <Figure name={p.figure as FigureName} label={DRAWN[p.figure]} />
            <div>
              <h4>{p.name}</h4>
              <p>
                <Say text={p.line} />
              </p>
              <p className="note">{p.when}</p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="sides__more">{sides.earlier}</h3>
      <ul className="jobs">
        {sides.jobs.map((j) => (
          <li key={j.name}>
            <h4>{j.name}</h4>
            <p>{j.what}</p>
            <p className="note">
              {j.where}, {j.when}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
