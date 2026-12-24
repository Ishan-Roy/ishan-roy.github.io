import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/Icon";
import { site } from "@/content/site";
import { others, search, skills, top, type Skill } from "@/content/skills";
import { getView, leave, onLand, onlyFacts, onView, placeOf, useView } from "@/facts/view";
import { isStill, onMotionChange } from "@/motion/motion";
import { stage } from "@/scene/stage";
import { clear, finish, isMoving, refit, settle, shakeHead, squeezeOut, takeBack, topBelow } from "@/motion/squeeze";

const ask = (about: string) => `mailto:${site.email}?subject=${encodeURIComponent(about)}`;

const Away = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

/** One line: where this skill can be seen at work. */
function Where({ skill }: { skill: Skill }) {
  return (
    <>
      <strong>{skill.name}:</strong>{" "}
      {skill.say ?? skill.proof?.map(([name, href], i) => (
        <Fragment key={name}>
          {i > 0 && ", "}
          {href?.startsWith("#") ? <a href={href}>{name}</a> : href ? <Away href={href}>{name}</Away> : name}
        </Fragment>
      )) ?? <a href={ask(skill.name)}>Ask me about it</a>}
    </>
  );
}

/** "closing": the skills are on their way back and take up no room any more. */
type Phase = "shut" | "open" | "closing";

/** A few skills to read at once, and a search for all of them. */
export function SkillBar() {
  const [phase, setPhase] = useState<Phase>("shut");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Skill | null>(null);
  const finder = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const rest = useRef<HTMLDivElement>(null);
  const last = useRef(others); // what lay there when it was closed

  const open = phase === "open";
  const asked = query.trim() !== "";
  const found = phase === "closing" ? last.current : asked ? search(query) : others;
  const none = asked && !found.length;
  const shown = picked ?? (asked && found.length === 1 ? found[0] : null);
  useEffect(() => void (last.current = found));

  /** Pressed by hand, the giant comes. With the keyboard the list is there at once. */
  const openUp = (byHand: boolean) => {
    if (open) return;
    const was = topBelow(finder.current!);
    rest.current!.style.minHeight = "";
    flushSync(() => setPhase("open"));
    if (byHand) squeezeOut(finder.current!, was);
    else settle(finder.current!, was);
  };
  const close = () => {
    if (!open) return;
    const was = topBelow(finder.current!);
    flushSync(() => {
      setPhase("closing");
      setQuery("");
      setPicked(null);
    });
    takeBack(finder.current!, was, () => setPhase("shut"));
  };
  /** Closed from the keyboard, which then needs a place to go on from. */
  const leaveBy = () => {
    input.current!.focus({ preventScroll: true });
    close();
  };
  const type = (next: string) => {
    openUp(false);
    if (isMoving()) settle(finder.current!, topBelow(finder.current!));
    // The blocks underneath stay where they are while the list gets shorter and longer.
    if (!asked && innerWidth > 900) rest.current!.style.minHeight = `${rest.current!.offsetHeight}px`;
    setQuery(next);
    setPicked(null);
  };

  useEffect(() => {
    if (none) shakeHead();
  }, [none]);

  const view = useView();
  useLayoutEffect(finish, [view]); // the black hole takes things from where they lie
  useEffect(() => {
    const el = finder.current!;
    let above = 0; // how much shorter the page gets above the reader
    const measure = () => {
      const r = rest.current!.getBoundingClientRect();
      if (getView() === "facts") above = el.dataset.phase === "open" && r.top < 0 ? r.height : 0;
    };
    const reset = () => {
      if (!onlyFacts()) return;
      clear(el);
      leave("full", placeOf("full") - above); // so the reader comes back to the same words
      above = 0;
      setPhase("shut");
      setQuery("");
      setPicked(null);
    };
    const sized = () => {
      refit(el);
      rest.current!.style.minHeight = "";
    };
    let width = innerWidth;
    const resize = () => innerWidth !== width && ((width = innerWidth), sized());
    const offs = [onView(measure), onLand(reset), onMotionChange(() => isStill() && finish())];
    addEventListener("resize", resize);
    return () => {
      offs.forEach((f) => f());
      removeEventListener("resize", resize);
      clear(el);
    };
  }, []);

  const pill = (s: Skill) => (
    <li key={s.name}>
      <button type="button" className="finder__pill" aria-pressed={shown === s} onClick={() => setPicked(picked === s ? null : s)}>
        {s.name}
      </button>
    </li>
  );

  return (
    <div className="finder" ref={finder} data-phase={phase} onKeyDown={(e) => e.key === "Escape" && open && (e.preventDefault(), leaveBy())}>
      <div className="finder__bar">
        <ul className="finder__top" aria-label="My top skills">
          {top.map(pill)}
        </ul>
        <div className="finder__search" onPointerEnter={(e) => e.pointerType === "mouse" && stage.scene?.expect()}>
          <label onClick={(e) => openUp(e.detail > 0)}>
            <span className="finder__tube" aria-hidden="true" />
            <Icon name="search" />
            <input
              ref={input}
              type="search"
              aria-label="Search all my skills"
              placeholder={`Search all ${skills.length} skills`}
              aria-controls="skills-found"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={40}
              value={query}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") (e.preventDefault(), openUp(false));
                else if (e.key === "Enter" && asked && found.length) setPicked(found[0]);
              }}
            />
          </label>
          {open && (
            <button type="button" className="finder__close" aria-label="Close the search" onClick={(e) => (e.detail > 0 ? close() : leaveBy())}>
              <Icon name="close" />
            </button>
          )}
        </div>
      </div>
      <p className="finder__where" aria-live="polite">
        {shown ? (
          <Where skill={shown} />
        ) : none ? (
          <>
            <strong>{query.trim()}</strong> is not on my list. <a href={ask(query.trim())}>Ask me about it</a>
          </>
        ) : (
          "Press a skill to see where I used it"
        )}
      </p>
      <p role="status" className="sr-only">
        {open && (asked ? `${found.length === 1 ? "1 skill" : `${found.length} skills`} found` : `${others.length} more skills below`)}
      </p>
      <div className="finder__rest" id="skills-found" ref={rest} hidden={phase === "shut"} inert={phase === "closing"}>
        <ul aria-label={asked ? "Skills found" : "More skills"}>{phase !== "shut" && found.map(pill)}</ul>
      </div>
    </div>
  );
}
