import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { thesis } from "@/content/site";
import { travelTo } from "@/motion/travel";
import { linksFor, PRODUCTS } from "@/scene/layouts";
import { useStage } from "@/scene/stage";
import { restingPlace } from "@/scene/story";
import { Say } from "@/translator/Say";
import { Chapter } from "./Chapter";

/** The thesis: products wired in pairs, then each joined once to a shared record. Scrolling or pressing goes from one to the other. */
export function Thesis() {
  const { joined } = useStage();
  return (
    <Chapter name="thesis" id="thesis" role={thesis.role} title={thesis.title} line={thesis.line} skills={thesis.skills}>
      <p className="proven">
        <Say text={thesis.proof} />
      </p>
      <ToggleGroup
        aria-label="What the blocks show"
        className="counts"
        orientation="vertical"
        spacing={0}
        value={[joined ? "1" : "0"]}
        onValueChange={(v) => v[0] && travelTo(() => restingPlace("thesis", Number(v[0])), 0.9)}
      >
        {[linksFor(PRODUCTS), PRODUCTS].map((n, i) => (
          <ToggleGroupItem key={n} value={String(i)} className="counts__one">
            <strong>{n}</strong>
            <span>
              <Say text={thesis.steps[i].label} />
              <small>
                <Say text={thesis.steps[i].more} />
              </small>
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Chapter>
  );
}
