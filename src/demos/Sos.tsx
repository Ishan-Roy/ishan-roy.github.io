import { useState } from "react";
import { Icon } from "@/components/Icon";

const PEOPLE = [
  { x: 40, y: 44, path: "M160 96H122L74 44H40" },
  { x: 280, y: 44, path: "M160 96H198L246 44H280" },
  { x: 160, y: 176, path: "M160 96V176" },
];

/** GeoPos: one press reaches three people. */
export function Sos() {
  const [sent, setSent] = useState(false);
  return (
    <div className="sos" data-sent={sent || undefined}>
      <div className="sos__map">
        <svg viewBox="0 0 320 216" aria-hidden="true" focusable="false">
          {PEOPLE.map((p) => (
            <path key={p.path} className="sos__track" d={p.path} />
          ))}
          {PEOPLE.map((p, i) => (
            <path key={p.path} className="sos__go" pathLength="1" style={{ "--i": i } as React.CSSProperties} d={p.path} />
          ))}
        </svg>
        {PEOPLE.map((p, i) => (
          <span key={p.path} className="sos__who" style={{ left: `${(p.x / 320) * 100}%`, top: `${(p.y / 216) * 100}%`, "--i": i } as React.CSSProperties}>
            <Icon name={sent ? "check" : "person"} />
          </span>
        ))}
        <button type="button" className="sos__press" aria-pressed={sent} aria-describedby="sos-status" onClick={() => setSent(!sent)}>
          SOS
        </button>
      </div>
      <p className="sos__status" id="sos-status" role="status">
        {sent ? "Three people informed. Press SOS again to reset." : "Press SOS to see who gets told."}
      </p>
    </div>
  );
}
