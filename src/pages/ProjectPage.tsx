import { Icon } from "@/components/Icon";
import { buttonVariants } from "@/components/ui/button";
import { projects, type Project } from "@/content/projects";
import { site } from "@/content/site";

const Tab = () => <span className="sr-only"> (opens in a new tab)</span>;

/** A project's slides, on a page with nothing else on it. */
export function ProjectPage({ project: p }: { project: Project }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="light" aria-hidden="true" />
      <header className="bar bar--plain">
        <a className="bar__name" href="/">
          <img src="/assets/images/IR.png" alt="" width="44" height="44" />
          {site.name}
        </a>
        <a className="bar__mail" data-past href={`mailto:${site.email}`}>
          Email me
        </a>
      </header>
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
      </main>
    </>
  );
}
export const findProject = (file: string) => projects.find((p) => p.file === file);
