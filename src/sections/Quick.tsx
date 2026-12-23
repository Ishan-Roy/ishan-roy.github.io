import { Icon } from "@/components/Icon";
import { buttonVariants } from "@/components/ui/button";
import { quick, site } from "@/content/site";
import type { Both } from "@/content/types";
import { Say } from "@/translator/Say";

const Text = ({ of }: { of: Both | string }) => (typeof of === "string" ? of : <Say text={of} />);

/** Everything a recruiter looks for first, on one screen. */
export function Quick() {
  return (
    <section className="quick" id="about" data-chapter="quick" aria-labelledby="about-title">
      <div className="quick__in">
        <img className="quick__photo" src="/assets/images/about/ishan-640.webp" alt="Ishan Roy" width="640" height="853" loading="lazy" decoding="async" />
        <div className="quick__head">
          <h2 id="about-title" className="title">
            <Say text={quick.title} />
          </h2>
          <p className="quick__line">
            <Say text={quick.line} />
          </p>
        </div>
        <dl className="quick__facts">
          {quick.facts.map((f) => (
            <div key={f.term}>
              <dt>{f.term}</dt>
              {f.rows.map(([what, when]) => (
                <dd key={typeof what === "string" ? what : what.it}>
                  <Text of={what} />
                  {when && (
                    <span className="quick__when">
                      <Text of={when} />
                    </span>
                  )}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <ul className="quick__numbers">
          {quick.numbers.map((x) => (
            <li key={x.n}>
              <a href={x.href}>
                <strong>{x.n}</strong>
                <Say text={x.what} />
              </a>
            </li>
          ))}
        </ul>
        <div className="quick__actions">
          <a className={buttonVariants({ size: "lg" })} href={`mailto:${site.email}`}>
            <Icon name="mail" />
            Email me
          </a>
          {site.cv && (
            <a className={buttonVariants({ size: "lg", variant: "outline" })} href={site.cv} download>
              <Icon name="download" />
              Download CV
            </a>
          )}
          <a className={buttonVariants({ size: "lg", variant: "link" })} href={site.linkedin} target="_blank" rel="noopener">
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <div className="quick__stage" data-stage aria-hidden="true" />
    </section>
  );
}
