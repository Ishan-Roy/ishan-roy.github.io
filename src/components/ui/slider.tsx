import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

/** shadcn's Base UI slider with one thumb, in the site's own size: big enough for a finger. */
function Slider({ className, "aria-label": label, ...props }: SliderPrimitive.Root.Props<number>) {
  return (
    <SliderPrimitive.Root className={cn("w-full", className)} data-slot="slider" thumbAlignment="edge" {...props}>
      <SliderPrimitive.Control className="relative flex h-11 w-full touch-none items-center select-none">
        <SliderPrimitive.Track data-slot="slider-track" className="relative h-2 w-full grow overflow-hidden rounded-[3px] bg-[color-mix(in_srgb,var(--text)_28%,transparent)] select-none">
          <SliderPrimitive.Indicator data-slot="slider-range" className="h-full bg-primary select-none" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          aria-label={label}
          className="relative block size-7 shrink-0 cursor-grab rounded-[7px] bg-primary transition-transform duration-150 select-none after:absolute after:-inset-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-[var(--text)] active:scale-[0.94] active:cursor-grabbing"
        />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
