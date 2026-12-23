import { topicus } from "@/content/site";
import { Chapter, Steps } from "./Chapter";

/** The internship: one tangled system, first in two parts and then in several. */
export function Topicus() {
  return (
    <Chapter name="topicus" id="topicus" also={["experience"]} role={topicus.role} title={topicus.title} line={topicus.line} skills={topicus.skills}>
      <Steps list={topicus.steps} />
    </Chapter>
  );
}
