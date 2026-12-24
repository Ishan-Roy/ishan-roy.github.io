import { lazy, Suspense, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { menu, site } from "@/content/site";
import { HoleButton } from "@/facts/HoleButton";
import { stopTour, useTouring } from "@/motion/travel";
import { useReading } from "@/scene/story";
import { ReadSwitch } from "@/translator/ReadSwitch";

/** The phone menu is only fetched by those who reach for it. */
const fetchMenu = () => import("./Menu");
const Menu = lazy(fetchMenu);

/** Chapters whose words scroll past under the header, so it needs something behind it. */
const PASSING = ["quick", "sides", "smaller", "apps", "study", "contact"];

export function Header() {
  const reading = useReading();
  const touring = useTouring();
  // Once the opening's own button has scrolled away, the header offers it instead.
  const [past, setPast] = useState(false);
  // The end of such a chapter still passes under the header when the next one is already being read.
  const [under, setUnder] = useState(false);
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0));
    watch.observe(document.querySelector(".opening__actions")!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const there = new Set<Element>();
    const watch = new IntersectionObserver(
      (all) => {
        for (const e of all) there[e.isIntersecting ? "add" : "delete"](e.target);
        setUnder(there.size > 0);
      },
      { rootMargin: "0px 0px -92% 0px" },
    );
    PASSING.forEach((key) => watch.observe(document.querySelector(`[data-chapter="${key}"]`)!));
    return () => watch.disconnect();
  }, []);

  // The menu may still be loading, and cannot hear Escape until it is there.
  useEffect(() => {
    if (!open) return;
    const cancel = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", cancel);
    return () => removeEventListener("keydown", cancel);
  }, [open]);

  const current = (chapters: readonly string[]) => (chapters.includes(reading) ? ("location" as const) : undefined);

  return (
    <>
      <header className="bar" data-over={under || PASSING.includes(reading) || undefined}>
        <div className="bar__back" aria-hidden="true">
          <div className="light" />
        </div>
        <a className="bar__name" href="#top">
          <img src="/assets/images/mark.png" alt="" width="44" height="44" />
          {site.name}
        </a>
        <nav className="bar__nav" aria-label="Main">
          {menu.map((m) => (
            <a key={m.id} href={`#${m.id}`} aria-current={current(m.chapters)}>
              {m.label}
            </a>
          ))}
        </nav>
        <div className="bar__end">
          <a className="bar__mail" data-past={past || undefined} href={`mailto:${site.email}`}>
            Email me
          </a>
          <ReadSwitch />
          <HoleButton />
          <button type="button" className="bar__menu" aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} onPointerEnter={fetchMenu} onFocus={fetchMenu} onClick={() => (setWanted(true), setOpen(true))}>
            <Icon name="menu" />
          </button>
          {wanted && (
            <Suspense>
              <Menu open={open} setOpen={setOpen} current={current} />
            </Suspense>
          )}
        </div>
      </header>
      {touring && (
        <Button className="tour" onClick={stopTour}>
          <Icon name="stop" />
          Stop the tour
        </Button>
      )}
      <p role="status" className="sr-only">
        {touring && "The page scrolls by itself now. Press any key to stop."}
      </p>
    </>
  );
}
