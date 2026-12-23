import { site } from "@/content/site";

/** The header of the pages without a model: the way home, and the way to write. */
export function PlainHeader() {
  return (
    <>
      <div className="light" aria-hidden="true" />
      <header className="bar bar--plain">
        <a className="bar__name" href="/">
          <img src="/assets/images/mark.png" alt="" width="44" height="44" />
          {site.name}
        </a>
        <a className="bar__mail" data-past href={`mailto:${site.email}`}>
          Email me
        </a>
      </header>
    </>
  );
}
