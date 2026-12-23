import { Slider } from "@/components/ui/slider";
import { thesis } from "@/content/site";
import { linksFor, PRODUCTS } from "@/scene/layouts";
import { arrange, useStage } from "@/scene/stage";
import { Say } from "@/translator/Say";
import { Chapter } from "./Chapter";

/** The thesis: products wired in pairs, then each joined once to a shared record. */
export function Thesis() {
  const { products } = useStage();
  return (
    <Chapter name="thesis" id="thesis" role={thesis.role} title={thesis.title} line={thesis.line}>
      <p className="proven">
        <Say text={thesis.proof} />
      </p>
      <div className="counter" aria-live="polite">
        {[linksFor(products), products].map((n, i) => (
          <p key={i}>
            <strong>{n}</strong>
            <Say text={thesis.steps[i]} />
          </p>
        ))}
      </div>
      <div className="amount">
        <Slider
          aria-label="Number of products"
          min={PRODUCTS.min}
          max={PRODUCTS.max}
          step={1}
          value={products}
          onValueChange={(products) => arrange({ products })}
        />
        <span className="amount__n">{products} products</span>
      </div>
      <p className="note">{thesis.note}</p>
    </Chapter>
  );
}
