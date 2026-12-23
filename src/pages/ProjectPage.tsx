import { Icon } from "@/components/Icon";
import { buttonVariants } from "@/components/ui/button";
import { projects, type Project } from "@/content/projects";
import { PlainHeader } from "./PlainHeader";

const Tab = () => <span className="sr-only"> (opens in a new tab)</span>;

/** A project's slides, on a page with nothing else on it. */
export function ProjectPage({ project: p }: { project: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <PlainHeader />
      <main className="project" id="main">
        <h1 className="title">{p.name}</h1>
        <p className="project__line">{p.line}</p>
        <p className="project__note">{p.note}</p>
        {p.slides && (
          <div className="project__slides">
            <iframe src={`https://www.canva.com/design/${p.slides}/view?embed`} title={`${p.name} project slides`} loading="lazy" allowFullScreen allow="fullscreen" />
          </div>
        )}
        {p.picture && <img className="project__picture" {...p.picture} />}
        <div className="project__links">
          <a className={buttonVariants()} href={`/#${p.back}`}>
            Back to the apps
          </a>
          {p.live && (
            <a className={buttonVariants({ variant: "outline" })} href={p.live} target="_blank" rel="noopener">
              <Icon name="language" />
              Visit the live site
              <Tab />
            </a>
          )}
          {p.slides && (
            <a className={buttonVariants({ variant: "link" })} href={`https://www.canva.com/design/${p.slides}/view`} target="_blank" rel="noopener">
              Open the slides on Canva
              <Tab />
            </a>
          )}
        </div>
        <p className="project__next">
          Next: <a href={`/${next.file}.html`}>{next.name}</a>
        </p>
      </main>
    </>
  );
}
export const findProject = (file: string) => projects.find((p) => p.file === file);
