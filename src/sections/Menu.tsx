import { useRef } from "react";
import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { menu, site } from "@/content/site";
import { goTo, startTour } from "@/motion/travel";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  current: (chapters: readonly string[]) => "location" | undefined;
}

/** The menu on a phone: up from the bottom, within reach of a thumb, and swiped away again. */
export default function Menu({ open, setOpen, current }: Props) {
  // Where to go once the drawer has closed and given the page its scroll back.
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
          {menu.map((m) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              aria-current={current(m.chapters)}
              onClick={(e) => {
                e.preventDefault();
                leave(() => {
                  history.pushState(null, "", `#${m.id}`);
                  goTo(m.id);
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
          <Button variant="outline" onClick={() => leave(startTour)}>
            <Icon name="play" />
            Show me around
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
