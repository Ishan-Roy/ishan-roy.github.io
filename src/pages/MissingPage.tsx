import { buttonVariants } from "@/components/ui/button";
import { PlainHeader } from "./PlainHeader";

/** What GitHub shows for an address that is not there. */
export function MissingPage() {
  return (
    <>
      <PlainHeader />
      <main className="missing" id="main">
        <h1 className="title">There is a block missing here</h1>
        <p>This page does not exist, or it has moved. The rest of the bridge still stands.</p>
        <a className={buttonVariants({ size: "lg" })} href="/">
          Go to the start
        </a>
        <img src="/assets/images/gap.webp" alt="A bridge of blocks between two banks, with its last block missing" width="1400" height="818" />
      </main>
    </>
  );
}
