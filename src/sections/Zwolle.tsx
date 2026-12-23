import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { zwolle } from "@/content/site";
import { arrange, useStage } from "@/scene/stage";
import { Say } from "@/translator/Say";
import { Chapter } from "./Chapter";

/** Zwolle: the blocks round the case stand for its groups, its KPIs or its risks. */
export function Zwolle() {
  const { piles } = useStage();
  return (
    <Chapter name="zwolle" id="zwolle" role={zwolle.role} title={zwolle.title} line={zwolle.line} skills={zwolle.skills}>
      <p className="around" id="around">
        <Say text={zwolle.hint} />
      </p>
      <ToggleGroup
        aria-labelledby="around"
        className="counts"
        orientation="vertical"
        spacing={0}
        value={[String(piles)]}
        onValueChange={(v) => v[0] && arrange({ piles: Number(v[0]) })}
      >
        {zwolle.counts.map((c) => (
          <ToggleGroupItem key={c.n} value={String(c.n)} className="counts__one">
            <strong>{c.n}</strong>
            <span>
              <Say text={c.label} />
              <small>
                <Say text={c.more} />
              </small>
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Chapter>
  );
}
