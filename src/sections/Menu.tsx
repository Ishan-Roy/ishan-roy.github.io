import { useRef } from "react";
import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { factsMenu, menu, site } from "@/content/site";
import { fetchShow, setView, useView } from "@/facts/view";
import { startTour, visit } from "@/motion/travel";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  current: (chapters: readonly string[]) => "location" | undefined;
}

/** The menu on a phone: up from the bottom, within reach of a thumb, and swiped away again. */
export default function Menu({ open, setOpen, current }: Props) {
  // Where to go once the drawer has closed and given the page its scroll back.
  const facts = useView() === "facts";
  const entries: readonly { id: string; label: string; chapters?: readonly string[] }[] = facts ? factsMenu : menu;
  const next = useRef<(() => void) | null>(null);
  const leave = (then: () => void) => {
    next.current = then;
    setOpen(false);
  };
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen) return;
        next.current?.();
        next.current = null;
      }}
    >
      <DrawerContent finalFocus={() => (next.current ? false : document.querySelector<HTMLElement>(".bar__menu"))}>
        <DrawerTitle className="sr-only">Menu</DrawerTitle>
        <DrawerClose className="drawer__close" aria-label="Close the menu">
          <Icon name="close" />
        </DrawerClose>
        <nav className="drawer__nav" aria-label="Main">
          {entries.map((m) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              aria-current={m.chapters && current(m.chapters)}
              onClick={(e) => {
                e.preventDefault();
                leave(() => {
                  visit(m.id);
                });
              }}
            >
              {m.label}
            </a>
          ))}
        </nav>
        <div className="drawer__end">
          <a className={buttonVariants()} href={`mailto:${site.email}`}>
            <Icon name="mail" />
            Email me
          </a>
          {!facts && (
            <Button variant="outline" onClick={() => leave(startTour)}>
              <Icon name="play" />
              Show me around
            </Button>
          )}
          <Button variant="outline" onFocus={fetchShow} onClick={() => leave(() => setView(facts ? "full" : "facts"))}>
            {facts ? "Bring it all back" : "Just the facts"}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
