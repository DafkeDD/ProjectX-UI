"use client";
import * as React from "react";
import { cn } from "./tw";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconden voor één volledige ronde; hoger is trager. */
  duration?: number;
  /** De andere kant op. */
  reverse?: boolean;
  /** Van onder naar boven in plaats van zijwaarts. */
  vertical?: boolean;
  /** Stilstaan zolang de muis erboven hangt. */
  pauseOnHover?: boolean;
  /** Ruimte tussen de kinderen. */
  gap?: number;
  /** Zachte rand links en rechts, zodat de inhoud niet hard afgesneden lijkt. */
  fade?: boolean;
  /** Hoe vaak de rij herhaald wordt; meer bij weinig inhoud. */
  repeat?: number;
}

/**
 * Marquee — rij die eindeloos doorloopt. Pure CSS, dus geen dependency en
 * geen JavaScript per frame. De inhoud wordt herhaald, zodat de lus naadloos is.
 */
export const Marquee = React.forwardRef<HTMLDivElement, MarqueeProps>(function Marquee(
  {
    duration = 28,
    reverse,
    vertical,
    pauseOnHover = true,
    gap = 20,
    fade,
    repeat = 2,
    className,
    children,
    style,
    ...rest
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "[--lui-marquee-duration:28s] [--lui-marquee-gap:20px] [--lui-marquee-direction:normal] flex gap-[var(--lui-marquee-gap)] w-full overflow-hidden motion-reduce:overflow-x-auto",
        vertical && "ui-marquee-vertical flex-col h-full [&.ui-marquee-fade]:[-webkit-mask-image:linear-gradient(to_bottom,_transparent,_#000_8%,_#000_92%,_transparent)] [&.ui-marquee-fade]:[mask-image:linear-gradient(to_bottom,_transparent,_#000_8%,_#000_92%,_transparent)]",
        fade && "ui-marquee-fade [-webkit-mask-image:linear-gradient(to_right,_transparent,_#000_8%,_#000_92%,_transparent)] [mask-image:linear-gradient(to_right,_transparent,_#000_8%,_#000_92%,_transparent)]",
        pauseOnHover && "ui-marquee-pausable",
        className
      )}
      style={{
        ...style,
        ["--lui-marquee-duration" as string]: `${duration}s`,
        ["--lui-marquee-gap" as string]: `${gap}px`,
        ["--lui-marquee-direction" as string]: reverse ? "reverse" : "normal",
      }}
      {...rest}
    >
      {Array.from({ length: Math.max(repeat, 2) }, (_, index) => (
        <div className="flex flex-none items-center gap-[var(--lui-marquee-gap)] min-w-[max-content] [animation:lui-marquee-x_var(--lui-marquee-duration)_linear_infinite_var(--lui-marquee-direction)] [.ui-marquee-vertical_&]:flex-col [.ui-marquee-vertical_&]:min-w-0 [.ui-marquee-vertical_&]:min-h-[max-content] [.ui-marquee-vertical_&]:[animation-name:lui-marquee-y] [.ui-marquee-pausable:hover_&]:[animation-play-state:paused] motion-reduce:[animation:none]" key={index} aria-hidden={index > 0 ? "true" : undefined}>
          {children}
        </div>
      ))}
    </div>
  );
});
