import { fetchShow, setView, useView } from "./view";

const point = (on: boolean) => fetchShow().then((show) => show.point(on), () => {});
const ready = () => fetchShow().then((show) => show.ready(), () => {});

/** A black hole with a disc of glowing gas. Pressed, it swallows everything but the facts; pressed again, it gives it all back. */
export function HoleButton() {
  const view = useView();
  const facts = view === "facts";
  return (
    <button
      type="button"
      className="hole"
      onPointerEnter={(e) => (e.pointerType === "mouse" ? point(true) : ready())}
      onPointerLeave={() => point(false)}
      onFocus={(e) => point(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => point(false)}
      onClick={() => setView(facts ? "full" : "facts")}
    >
      {/* both labels keep their place, so the button never moves */}
      <span className="hole__label">
        <span aria-hidden={facts} data-off={facts || undefined}>
          Just the facts
        </span>
        <span aria-hidden={!facts} data-off={!facts || undefined}>
          Bring it all back
        </span>
      </span>
      <span className="hole__disc" aria-hidden="true">
        <img src="/assets/images/hole.webp" alt="" width="80" height="80" />
      </span>
    </button>
  );
}
