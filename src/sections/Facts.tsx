import { Fragment, type ReactNode } from "react";
import { facts, factsMenu, site, study } from "@/content/site";
import { Say } from "@/translator/Say";

/** Everything a hurried reader needs, on one quiet page: what, where and when. */
function Part({ id, children }: { id: (typeof factsMenu)[number]["id"]; children: ReactNode }) {
  return (
    <section className="facts__part" aria-labelledby={id}>
      <h2 id={id}>{factsMenu.find((m) => m.id === id)!.label}</h2>
      <div>{children}</div>
    </section>
  );
}
function Rows({ rows }: { rows: typeof facts.experience }) {
  return (
    <ul>
      {rows.map(({ when, name, where, what, apps }) => (
        <li key={name} className="facts__row">
          <span className="facts__when">{when}</span>
          <div>
            <h3>{name}</h3>
            <p className="facts__where">{where}</p>
            {what && <p>{typeof what === "string" ? what : <Say text={what} />}</p>}
            {apps && (
              <p>
                {apps.map(([app, href], i) => (
                  <Fragment key={app}>
                    {i > 0 && ", "}
                    {href ? <a href={href}>{app}</a> : app}
                  </Fragment>
                ))}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
/** "Microsoft, Jun 2022": who and when. The name of a school may have a comma of its own. */
const split = (by: string) => [by.slice(0, by.lastIndexOf(", ")), by.slice(by.lastIndexOf(", ") + 2)];
const certs = study.certs.map((c) => ({ ...c, who: split(c.by)[0], when: split(c.by)[1] })).sort((a, b) => Date.parse(`1 ${b.when}`) - Date.parse(`1 ${a.when}`));
const list = (items: string[]) => items.join(", ").replace(/^./, (c) => c.toUpperCase());

export function Facts() {
  return (
    <article className="facts">
      <div className="facts__in">
        <header className="facts__top">
          <div>
            <h1 id="facts-name" tabIndex={-1}>
              {site.name}
            </h1>
            <p className="facts__line">
              <Say text={facts.line} />
            </p>
            <p className="facts__about">{facts.about.join(". ")}</p>
            <p className="facts__contact">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              {site.cv && (
                <a href={site.cv} download>
                  Download CV
                </a>
              )}
              <a href={site.linkedin}>LinkedIn</a>
              <a href={site.github}>GitHub</a>
            </p>
          </div>
          <img src="/assets/images/ishan.jpg" alt={site.name} width="360" height="360" loading="lazy" decoding="async" />
        </header>
        <Part id="facts-experience">
          <Rows rows={facts.experience} />
        </Part>
        <Part id="facts-skills">
          <dl>
            {facts.skills.map(([name, skills]) => (
              <div key={name} className="facts__row">
                <dt className="facts__when">{name}</dt>
                <dd>{list(skills)}</dd>
              </div>
            ))}
          </dl>
        </Part>
        <Part id="facts-education">
          <Rows rows={facts.education} />
        </Part>
        <Part id="facts-projects">
          <Rows rows={facts.projects} />
        </Part>
        <Part id="facts-certificates">
          <ul>
            {certs.map((c) => (
              <li key={c.name} className="facts__row">
                <span className="facts__when">{c.when}</span>
                <p>
                  <a href={c.href}>{c.name}</a>
                  <span className="facts__where">{c.who}</span>
                </p>
              </li>
            ))}
          </ul>
        </Part>
      </div>
    </article>
  );
}
