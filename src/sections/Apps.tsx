import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apps } from "@/content/site";
import { Ayna } from "@/demos/Ayna";
import { Shrink } from "@/demos/Shrink";
import { Sos } from "@/demos/Sos";
import { Timer } from "@/demos/Timer";
import type { FigureName } from "@/figures/all";
import { Figure } from "@/figures/Figure";
import { followLinks, goTo } from "@/motion/travel";
import { Say } from "@/translator/Say";

const FIGURES: Record<string, [FigureName, string]> = {
  p1: ["press", "A photo in a press"],
  p2: ["terrain", "A field that rises under the pointer"],
  p3: ["lungs", "A pair of lungs that comes apart in layers"],
  p4: ["relay", "A signal passed on from point to point"],
  p5: ["register", "A week of attendance, one row for each person"],
  p6: ["hourglass", "An hourglass"],
};
const DEMOS: Record<string, ReactNode> = {
  p1: <Shrink />,
  p2: <Ayna />,
  p3: <Figure name="lungs" label={FIGURES.p3[1]} caption />,
  p4: <Sos />,
  p5: <Figure name="register" label={FIGURES.p5[1]} caption />,
  p6: <Timer />,
};
const isApp = (id: string) => id in DEMOS;

/**
 * Older work, so it stays folded up until someone asks for it, or follows a link into it. Then six apps stand on a shelf
 * of blocks, and taking one down opens it underneath.
 */
export function Apps() {
  const [open, setOpen] = useState("p1");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = (id: string) => {
      if (isApp(id)) setOpen(id);
      if (isApp(id) || id === "work") setShown(true);
    };
    const byAddress = () => {
      const id = location.hash.slice(1);
      if (!isApp(id) && id !== "work") return;
      show(id);
      requestAnimationFrame(() => goTo(id)); // it was hidden, so the browser could not go there itself
    };
    byAddress();
    addEventListener("hashchange", byAddress);
    const unfollow = followLinks(show);
    return () => {
      removeEventListener("hashchange", byAddress);
      unfollow();
    };
  }, []);

  return (
    <section className="apps" id="work" data-chapter="apps" data-shown={shown || undefined} aria-labelledby="work-title">
      <div className="apps__head">
        <div>
          <h2 id="work-title" className="title">
            <Say text={apps.title} />
          </h2>
          <p>
            <Say text={apps.line} />
          </p>
        </div>
        <Button className="apps__toggle" variant="outline" size="lg" aria-expanded={shown} aria-controls="apps" onClick={() => setShown(!shown)}>
          {shown ? apps.hide : apps.show}
          <Icon name="more" />
        </Button>
      </div>
      <Tabs id="apps" className="apps__fold" value={open} onValueChange={(v) => setOpen(v as string)}>
        <TabsList activateOnFocus className="apps__shelf" aria-label="Apps">
          {apps.list.map((a) => (
            <TabsTrigger key={a.id} value={a.id} className="apps__tab" aria-label={a.name} aria-controls={a.id}>
              <span className="apps__name">{a.name}</span>
              <Figure name={FIGURES[a.id][0]} label={FIGURES[a.id][1]} />
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="apps__stage" data-stage aria-hidden="true" />
        {apps.list.map((a) => (
          <TabsContent key={a.id} value={a.id} id={a.id} keepMounted className="app" data-app={a.id}>
            <div className="app__words">
              <h3>{a.name}</h3>
              <p>
                <Say text={a.line} />
              </p>
              {a.slides && (
                <a className={buttonVariants({ variant: "link" })} href={a.slides}>
                  {a.id === "p5" ? "About this project" : "Project slides"}
                </a>
              )}
              <p className="note">{a.note}</p>
            </div>
            <div className="app__demo">{DEMOS[a.id]}</div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
