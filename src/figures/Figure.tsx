import { useEffect, useRef, useState } from "react";
import { isStill } from "@/motion/motion";
import type { FigureName } from "./all";

interface Props {
  name: FigureName;
  label: string;
  /** show the figure's own caption while it is being used */
  caption?: boolean;
}

/** A line figure that answers the pointer. It is fetched when it comes near the window and shows what it does once. */
export function Figure({ name, label, caption = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState("");

  useEffect(() => {
    const el = box.current!;
    let dead = false;
    let destroy = () => {};
    let seen: IntersectionObserver | null = null;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./all")
          .then(({ mountFigure }) => {
            if (dead) return;
            const figure = mountFigure(name, el, label, (t) => setRead(/^rest$/i.test(t) ? "" : t));
            destroy = figure.destroy;
            if (isStill()) return;
            seen = new IntersectionObserver(
              ([v]) => {
                if (!v.isIntersecting) return;
                seen!.disconnect();
                if (!isStill() && !el.matches(":hover")) figure.lap();
              },
              { threshold: 0.8 },
            );
            seen.observe(el);
          })
          .catch(() => {}); // the words beside it say the same
      },
      { rootMargin: "300px" },
    );
    near.observe(el);
    return () => {
      dead = true;
      near.disconnect();
      seen?.disconnect();
      destroy();
    };
  }, [name, label]);

  return (
    <div className="figure" data-solid>
      <div ref={box} className="figure__stage" />
      {caption && (
        <p className="figure__read" aria-hidden="true">
          {read}
        </p>
      )}
    </div>
  );
}
