import type { ReactNode } from "react";
import type { Both } from "@/content/types";
import { Say } from "@/translator/Say";

interface Props {
  /** its key in the story */
  name: string;
  id: string;
  /** addresses that older links to the site use for this place */
  also?: string[];
  role?: string;
  title: Both;
  line: Both;
  /** what it took, for whoever reads for skills first */
  skills?: Both;
  children?: ReactNode;
  /** what lies on the model's side: labels that move with it */
  over?: ReactNode;
}

/** A chapter that stays in the window while the blocks rearrange: words on one side, the model on the other. */
export function Chapter({ name, id, also = [], role, title, line, skills, children, over }: Props) {
  return (
    <section className={`chapter chapter--${name}`} id={id} data-chapter={name} data-step="1" aria-labelledby={`${id}-title`}>
      {also.map((a) => (
        <span key={a} id={a} className="anchor" />
      ))}
      <div className="chapter__pin">
        <div className="chapter__words">
          <h2 id={`${id}-title`} className="chapter__title">
            <Say text={title} />
          </h2>
          {role && <p className="chapter__role">{role}</p>}
          <p className="chapter__line">
            <Say text={line} />
          </p>
          {skills && (
            <p className="chapter__skills">
              <strong>Skills:</strong> <Say text={skills} />
            </p>
          )}
        </div>
        <div className="chapter__stage" data-stage>
          {over}
        </div>
        <div className="chapter__tools">{children}</div>
      </div>
    </section>
  );
}

/** What is happening on the model right now, one sentence per step. */
export function Steps({ list }: { list: Both[] }) {
  return (
    <ol className="chapter__steps">
      {list.map((s) => (
        <li key={s.it}>
          <Say text={s} />
        </li>
      ))}
    </ol>
  );
}
