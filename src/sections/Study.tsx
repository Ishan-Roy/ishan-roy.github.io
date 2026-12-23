import { Icon } from "@/components/Icon";
import { study } from "@/content/site";
import { Say } from "@/translator/Say";

export function Study() {
  return (
    <section className="study" id="education" aria-labelledby="education-title">
      <h2 id="education-title" className="title">
        {study.title}
      </h2>
      <p className="study__story">
        <Say text={study.story} />
      </p>
      <ul className="study__degrees">
        {study.degrees.map((d) => (
          <li key={d.name}>
            <h3>{d.name}</h3>
            <p className="study__where">
              {d.where}
              <span>{d.when}</span>
            </p>
            {d.what.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </li>
        ))}
      </ul>
      <dl className="study__school">
        {study.school.map((s) => (
          <div key={s.name}>
            <dt>{s.name}</dt>
            <dd>
              {s.where}, {s.when}
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="study__certs" id="certificates">
        {study.certTitle}
      </h3>
      <ul className="certs">
        {study.certs.map((c) => (
          <li key={c.name}>
            <a href={c.href} target="_blank" rel="noopener">
              <strong>{c.name}</strong>
              <span>
                {c.by}, {c.when}
              </span>
              <span className="certs__go">
                Verify
                <Icon name="open" />
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="study__also">{study.also}</p>
    </section>
  );
}
