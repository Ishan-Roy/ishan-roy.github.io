import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

/** The bridge from the top of this page, just finished. */
const PHOTO = "/assets/images/work/bridge.jpg";
const MAX = 4000;
const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)}\u00a0MB` : `${Math.round(n / 1024)}\u00a0KB`);

/** ShrinkPic: saves a photo again at a lower quality, in this tab. */
export function Shrink() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const job = useRef({ busy: false, again: false, quality: 40, dead: false });
  const file = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [quality, setQuality] = useState(40);
  const [before, setBefore] = useState({ url: PHOTO, bytes: 0, mine: false });
  const [after, setAfter] = useState({ url: "", bytes: 0 });
  const [original, setOriginal] = useState(false);
  const [problem, setProblem] = useState("");

  const encode = useCallback(() => {
    const j = job.current;
    if (!canvas.current) return;
    if (j.busy) return void (j.again = true);
    j.busy = true;
    canvas.current.toBlob(
      (blob) => {
        j.busy = false;
        if (j.dead) return;
        if (blob) setAfter({ url: URL.createObjectURL(blob), bytes: blob.size });
        if (j.again) (j.again = false), encode();
      },
      "image/jpeg",
      j.quality / 100,
    );
  }, []);

  const use = useCallback(
    async (blob: Blob, mine: boolean) => {
      const picture = await createImageBitmap(blob);
      const scale = Math.min(1, MAX / Math.max(picture.width, picture.height));
      const c = (canvas.current ??= document.createElement("canvas"));
      c.width = Math.round(picture.width * scale);
      c.height = Math.round(picture.height * scale);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff"; // JPEG has no see-through parts
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(picture, 0, 0, c.width, c.height);
      picture.close();
      if (job.current.dead) return;
      setProblem("");
      setBefore({ url: mine ? URL.createObjectURL(blob) : PHOTO, bytes: blob.size, mine });
      encode();
    },
    [encode],
  );

  useEffect(() => {
    const j = job.current;
    j.dead = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        fetch(PHOTO)
          .then((r) => r.blob())
          .then((b) => (canvas.current ? undefined : use(b, false))) // unless they were quicker with a photo of their own
          .catch(() => setProblem("The photo could not be loaded. Try one of your own."));
      },
      { rootMargin: "900px" },
    );
    near.observe(root.current!);
    return () => {
      j.dead = true;
      near.disconnect();
    };
  }, [use]);
  // Pictures made here are let go as soon as the next one has replaced them.
  useEffect(() => () => void (after.url && URL.revokeObjectURL(after.url)), [after.url]);
  useEffect(() => () => void (before.mine && URL.revokeObjectURL(before.url)), [before]);

  const less = before.bytes && after.bytes ? Math.round((1 - after.bytes / before.bytes) * 100) : 0;
  const show = (on: boolean) => () => setOriginal(on);

  return (
    <div className="shrink" ref={root}>
      <div className="shrink__view">
        <img src={after.url || PHOTO} alt={before.mine ? "Your photo, made smaller" : "Two block people, one from each side, hugging on the finished bridge"} loading="lazy" width="1400" height="1200" />
        <img src={before.url} alt="" aria-hidden="true" loading="lazy" width="1400" height="1200" data-on={original || undefined} />
        <span className="shrink__which">{original ? "Original" : less >= 0 ? "Smaller" : "Compressed"}</span>
      </div>
      <div className="shrink__panel">
        <p className="shrink__result" aria-live="polite">
          <strong>{less >= 0 ? `${less}% smaller` : "Already small"}</strong>
          {before.bytes > 0 && (
            <span>
              {size(before.bytes)} to {size(after.bytes)}
            </span>
          )}
        </p>
        <div className="shrink__quality">
          <span id="shrink-quality">Quality</span>
          <output>{quality}</output>
          <Slider
            aria-label="Quality"
            min={5}
            max={95}
            value={quality}
            onValueChange={(v) => {
              setQuality(v);
              job.current.quality = v;
              encode();
            }}
          />
        </div>
        <div className="shrink__buttons">
          <Button
            variant="outline"
            aria-pressed={original}
            onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), setOriginal(true))}
            onPointerUp={show(false)}
            onPointerCancel={show(false)}
            onLostPointerCapture={show(false)}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), setOriginal(true))}
            onKeyUp={show(false)}
            onBlur={show(false)}
          >
            Hold to see the original
          </Button>
          <Button variant="link" onClick={() => file.current?.click()}>
            Try your own photo
          </Button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) use(f, true).catch(() => setProblem("That file could not be read as a photo."));
              e.target.value = "";
            }}
          />
        </div>
        {problem && <p role="alert">{problem}</p>}
      </div>
    </div>
  );
}
