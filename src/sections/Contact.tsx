import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { contact, site } from "@/content/site";
import { stage, useStage } from "@/scene/stage";
import { Say } from "@/translator/Say";

const mail = (subject?: string) => `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

export function Contact() {
  const { ended } = useStage();
  const address = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const timer = useRef(0);

  const copy = async () => {
    let worked: "yes" | "no" = "yes";
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      worked = "no";
      getSelection()?.selectAllChildren(address.current!);
    }
    setCopied(worked);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(""), 3000);
  };

  return (
    <section className="contact" id="contact" data-chapter="contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="title">
        <Say text={contact.title} />
      </h2>
      <div className="contact__mail">
        <a ref={address} href={mail()}>
          {site.email}
        </a>
        <Button className="contact__copy" variant="outline" onClick={copy}>
          <Icon name={copied === "yes" ? "check" : "copy"} />
          <span className="label">{copied === "yes" ? "Copied" : "Copy"}</span>
        </Button>
        <span role="status" className={copied === "no" ? "note" : "sr-only"}>
          {copied === "yes" && "Email address copied"}
          {copied === "no" && "Your browser blocked copying. The address is selected."}
        </span>
      </div>
      <div className="contact__ways">
        {contact.subjects.map(([label, subject]) => (
          <a key={label} className={buttonVariants({ variant: "outline" })} href={mail(subject)}>
            {label}
          </a>
        ))}
        {site.cv && (
          <a className={buttonVariants({ variant: "outline" })} href={site.cv} download>
            <Icon name="download" />
            Download CV
          </a>
        )}
      </div>
      <div className="contact__links">
        <a href={site.linkedin} target="_blank" rel="noopener">
          LinkedIn
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={site.github} target="_blank" rel="noopener">
          GitHub
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className="contact__where">{contact.where}</p>
      <div className="contact__stage" data-stage aria-hidden="true" />
      <div className="contact__place">
        <Button disabled={ended} onClick={() => stage.scene?.placeKeystone()}>
          <Icon name={ended ? "check" : "place"} />
          {ended ? "Bridge complete" : "Place the last block"}
        </Button>
        <p role="status">{ended && <Say text={contact.done} />}</p>
      </div>
      <footer className="foot">
        <p>© 2026 Ishan Roy</p>
        <a href={site.source} target="_blank" rel="noopener">
          See the code of this page
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href="#top">Back to the top</a>
      </footer>
    </section>
  );
}
