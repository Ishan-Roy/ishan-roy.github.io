import { topicus } from "@/content/site";
import { pointer, usePointed } from "@/scene/stage";
import { Say } from "@/translator/Say";
import { Chapter, Steps } from "./Chapter";

/** The internship: one system, then two parts, then seven domains. */
export function Topicus() {
  const pointed = usePointed("seven");
  return (
    <Chapter name="topicus" id="topicus" also={["experience"]} role={topicus.role} title={topicus.title} line={topicus.line}>
      <Steps list={topicus.steps} />
      <ul className="pick pick--domains">
        {topicus.domains.map((d, i) => (
          <li key={d.it}>
            <button type="button" data-on={pointed === i || undefined} {...pointer("seven", i)}>
              <Say text={d} />
            </button>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}
