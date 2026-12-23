import { way } from "@/content/site";
import { travelTo } from "@/motion/travel";
import { PLACES } from "@/scene/layouts";
import { pointAt, usePointed, useStage } from "@/scene/stage";
import { restingPlace } from "@/scene/story";
import { Chapter } from "./Chapter";

/** How I got here. The white block walks from place to place as the reader scrolls, or goes where it is sent. */
export function Way() {
  const { stand } = useStage();
  const pointed = usePointed("path");
  const go = (k: number) => travelTo(() => restingPlace("path", k), 0.7);
  return (
    <Chapter name="path" id="education" title={way.title} line={way.line}>
      <ol className="way" style={{ "--places": PLACES } as React.CSSProperties}>
        {way.places.map((p, k) => (
          <li key={p.name} data-here={stand === k || undefined}>
            <h3>
              <button
                type="button"
                className="way__go"
                aria-current={stand === k ? "step" : undefined}
                data-on={pointed === k || undefined}
                onClick={() => go(k)}
                onPointerEnter={(e) => e.pointerType === "mouse" && pointAt("path", k)}
                onPointerLeave={(e) => e.pointerType === "mouse" && pointAt("path", -1)}
              >
                {p.name}
              </button>
            </h3>
            <div className="way__more">
              <p className="way__where">
                {p.where}, {p.when}
              </p>
              {p.what.map((w) => (
                <p key={w}>{w}</p>
              ))}
              {p.more && (
                <p className="way__link">
                  <a href={p.more[0]}>{p.more[1]}</a>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}
