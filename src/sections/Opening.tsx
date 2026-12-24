import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { opening, site } from "@/content/site";
import { setPaused, usePaused } from "@/motion/motion";
import { startTour } from "@/motion/travel";
import { stage, useStage } from "@/scene/stage";
import { Say } from "@/translator/Say";
import { Signature } from "./Signature";

export function Opening() {
  const { placed } = useStage();
  const paused = usePaused();

  return (
    <section className="opening" id="top" data-chapter="opening" aria-labelledby="headline">
      <div className="opening__words">
        <h1 id="headline" className="opening__headline">
          <Say text={opening.headline} />
        </h1>
        <p className="opening__line">
          <Say text={opening.line} />
        </p>
        <div className="opening__actions actions">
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
          <a className={buttonVariants({ size: "lg", variant: "link" })} href={site.github} target="_blank" rel="noopener">
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="opening__stage" data-stage aria-hidden="true" />
      <div className="me">
        <img src="/assets/images/ishan.jpg" alt="Ishan Roy" width="360" height="360" />
        <div>
          <Signature />
          <p className="me__name">{site.name}</p>
          <ul>
            {opening.proof.map((text) => (
              <li key={text.business}>
                <Say text={text} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="opening__tools">
        <Button variant="outline" disabled={placed} onClick={() => stage.scene?.placeKeystone()}>
          <Icon name={placed ? "check" : "place"} />
          {placed ? "Bridge complete" : "Place the last block"}
        </Button>
        <Button className="opening__tour" variant="outline" onClick={startTour}>
          <Icon name="play" />
          Show me around
        </Button>
        <Button className="opening__pause" variant="ghost" onClick={() => setPaused(!paused)}>
          <Icon name={paused ? "play" : "pause"} />
          <span className="label">{paused ? "Play motion" : "Pause motion"}</span>
        </Button>
      </div>
    </section>
  );
}
