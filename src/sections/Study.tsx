import { Icon } from "@/components/Icon";
import { study } from "@/content/site";

/** The certificates, each with a link to the page of whoever gave it. */
export function Study() {
  return (
    <section className="study" id="certificates" data-chapter="study" aria-labelledby="certificates-title">
      <h2 id="certificates-title" className="title">
        {study.certTitle}
      </h2>
      <ul className="certs">
        {study.certs.map((c) => (
          <li key={c.name}>
            <strong>{c.name}</strong>
            <span>{c.by}</span>
            <a href={c.href} target="_blank" rel="noopener">
              Verify
              <Icon name="open" />
              <span className="sr-only"> {c.name} (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="study__school">{study.school}</p>
    </section>
  );
}
