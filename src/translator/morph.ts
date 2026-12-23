import gsap from "gsap";

const key = (el: Element) => (el.textContent ?? "").toLowerCase().replace(/[^\p{L}\p{N}-]/gu, "");
const words = (el: Element | null) => (el ? Array.from(el.querySelectorAll<HTMLElement>("[data-word]")) : []);

/**
 * Words that exist on both sides travel to their new place; the others leave and arrive.
 * Positions are read from the screen, so a flip that is interrupted carries on from where the words are.
 */
export function morphText(commit: () => void, still: boolean) {
  const says = Array.from(document.querySelectorAll<HTMLElement>("[data-say]")).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > -100 && r.top < innerHeight + 100;
  });
  const from = document.documentElement.dataset.read === "it" ? "it" : "business";
  const to = from === "it" ? "business" : "it";

  const seen = says.map((say) => {
    const old = words(say.querySelector(`[data-lang="${from}"]`));
    return old.map((el) => ({ el, k: key(el), r: el.getBoundingClientRect(), o: Number(getComputedStyle(el).opacity) }));
  });
  says.forEach((say) => {
    const all = words(say);
    gsap.killTweensOf(all);
    gsap.set(all, { clearProps: "transform,opacity" });
    say.querySelectorAll("[data-leaving]").forEach((el) => el.removeAttribute("data-leaving"));
  });
  commit();
  if (still) return;

  says.forEach((say, s) => {
    const pool = [...seen[s]];
    const leaving = say.querySelector<HTMLElement>(`[data-lang="${from}"]`);
    const next = words(say.querySelector(`[data-lang="${to}"]`)).map((el) => ({ el, r: el.getBoundingClientRect() }));

    let arrivals = 0;
    next.forEach(({ el, r }) => {
      const at = pool.findIndex((p) => p.k === key(el));
      if (at >= 0) {
        const [match] = pool.splice(at, 1);
        gsap.set(match.el, { opacity: 0 });
        gsap.fromTo(
          el,
          { x: match.r.left - r.left, y: match.r.top - r.top, opacity: match.o },
          { x: 0, y: 0, opacity: 1, duration: 0.7, ease: "power3.inOut", clearProps: "transform,opacity" },
        );
      } else {
        gsap.fromTo(
          el,
          { yPercent: 45, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.5, delay: 0.22 + arrivals++ * 0.028, ease: "power3.out", clearProps: "transform,opacity" },
        );
      }
    });

    if (!leaving) return;
    leaving.setAttribute("data-leaving", "");
    const gone = pool.map((p) => p.el);
    const done = () => {
      leaving.removeAttribute("data-leaving");
      gsap.set(words(leaving), { clearProps: "transform,opacity" });
    };
    if (gone.length) gsap.to(gone, { yPercent: -35, opacity: 0, duration: 0.24, stagger: 0.012, ease: "power2.out", onComplete: done });
    else done();
  });
}
