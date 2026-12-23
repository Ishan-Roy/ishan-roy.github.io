import { Fragment } from "react";
import type { Both, Read } from "@/content/types";

function Version({ text, lang, same }: { text: string; lang: Read; same?: boolean }) {
  return (
    <span data-lang={lang} data-same={same || undefined}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span data-word>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * A text in both languages. Both sit in the same grid cell, so flipping never moves what is below.
 * Without JavaScript both are shown, except where the second would only repeat the first.
 */
export function Say({ text }: { text: Both }) {
  return (
    <span data-say>
      <Version text={text.business} lang="business" />
      <Version text={text.it} lang="it" same={text.it === text.business} />
    </span>
  );
}
