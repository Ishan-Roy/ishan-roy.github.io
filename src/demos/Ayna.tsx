import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Button, buttonVariants } from "@/components/ui/button";

const SITE = "https://ishan-roy.github.io/AYNA/";

/** AYNA is still online: the screenshot can be swapped for the real site. */
export function Ayna() {
  const [live, setLive] = useState(false);
  return (
    <div className="ayna">
      <div className="ayna__desk">
        {live ? (
          <iframe src={SITE} title="AYNA, the live website" />
        ) : (
          <img src="/assets/images/work/ayna-desktop.jpg" alt="The AYNA website on a laptop: a close photo of rice ears under the title AYNA" width="1400" height="875" loading="lazy" decoding="async" />
        )}
      </div>
      <img className="ayna__phone" src="/assets/images/work/ayna-phone.jpg" alt="The AYNA website on a phone: the menu above the same rice photo" width="480" height="1039" loading="lazy" decoding="async" />
      <div className="ayna__buttons">
        <Button variant="outline" onClick={() => setLive(!live)}>
          {live ? "Back to the screenshot" : "Load the live site here"}
        </Button>
        <a className={buttonVariants({ variant: "link" })} href={SITE} target="_blank" rel="noopener">
          <Icon name="language" />
          Visit the live site
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
