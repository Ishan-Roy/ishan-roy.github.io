import { Fragment } from "react";
import { sides } from "@/content/site";
import { Say } from "@/translator/Say";
import { SkillBar } from "./SkillBar";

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
      <h4>Skills</h4>
      <p className="side__tools">{side.skills.join(", ")}</p>
      <h4 id={name === "business" ? "tools" : undefined}>{side.toolsName}</h4>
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
      <SkillBar />
      <div className="sides__stage" data-stage aria-hidden="true" />
      <div className="sides__pair">
        <Side side={sides.forBusiness} name="business" />
        <Side side={sides.forIt} name="it" />
      </div>
    </section>
  );
}
