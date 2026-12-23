import { Icon } from "@/components/Icon";
import { study } from "@/content/site";

/** The certificates, each with a link to check it. */
export function Study() {
  return (
    <section className="study" id="certificates" data-chapter="study" aria-labelledby="certificates-title">
      <h2 id="certificates-title" className="title">
        {study.certTitle}
      </h2>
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
      <div className="study__also">
        <p>{study.also}</p>
        <p>{study.school}</p>
      </div>
    </section>
  );
}
