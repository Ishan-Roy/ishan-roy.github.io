import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { words } from "@/content/site";
import { setRead, useRead } from "@/translator/store";
import { Chapter } from "./Chapter";

/** The idea of the page in one object: a wall that asks WHY on one side and HOW on the other. */
export function Words() {
  const read = useRead();
  return (
    <Chapter name="words" id="languages" title={words.title} line={words.line}>
      <Button className="words__walk" onClick={() => setRead(read === "it" ? "business" : "it")}>
        <Icon name="round" />
        {words.walk}
      </Button>
      {/* Your own words come first, so the columns change places with the reader. */}
      <table className="phrases">
        <thead>
          <tr>
            <th scope="col">{words.heads.business}</th>
            <th scope="col">{words.heads.it}</th>
          </tr>
        </thead>
        <tbody>
          {words.pairs.map((p) => (
            <tr key={p.it}>
              <td>{p.business}</td>
              <th scope="row">{p.it}</th>
            </tr>
          ))}
        </tbody>
      </table>
    </Chapter>
  );
}
