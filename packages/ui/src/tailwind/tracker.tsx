"use client";
import * as React from "react";
import { cn } from "./tw";
import { VisuallyHidden } from "./visually-hidden";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TRACKER: Record<string, string> = {
  "sm": "[--lui-tracker-h:18px]",
  "lg": "[--lui-tracker-h:40px]",
  "row": "flex gap-[2px] w-full",
  "block": "relative flex-1 min-w-[3px] h-[var(--lui-tracker-h)] rounded-[3px] bg-surface-3 [transition:opacity_var(--dur-fast),_transform_var(--dur-fast)] hover:opacity-[.8] hover:[transform:scaleY(1.08)] data-[tone=green]:bg-green data-[tone=amber]:bg-amber data-[tone=red]:bg-red data-[tone=accent]:bg-accent data-[tone=neutral]:bg-surface-3 motion-reduce:hover:[transform:none] [transform-origin:bottom] [animation:lui-tracker-in_.4s_var(--ease-out)_backwards] [animation-delay:calc(var(--i,_0)_*_12ms)]",
  "tip": "absolute bottom-[calc(100%_+_8px)] left-[50%] [transform:translateX(-50%)] z-[2] py-[5px] px-[9px] whitespace-nowrap border border-solid border-border rounded-sm bg-surface shadow-lg text-[12px] text-text pointer-events-none",
  "foot": "flex justify-between text-xs text-text-3",
};

export type TrackerTone = "green" | "amber" | "red" | "accent" | "neutral";

export interface TrackerBlock {
  tone: TrackerTone;
  /** Tekst in de tooltip; zonder tekst blijft het blokje stil. */
  tooltip?: React.ReactNode;
  label?: string;
  color?: string;
}

export interface TrackerProps extends React.HTMLAttributes<HTMLDivElement> {
  data: TrackerBlock[];
  size?: "sm" | "md" | "lg";
  /** Tekst links en rechts onder de reeks, bv. "30 dagen geleden" en "vandaag". */
  startLabel?: React.ReactNode;
  endLabel?: React.ReactNode;
  /** Toegankelijke naam voor de hele reeks. */
  label?: string;
  emptyLabel?: React.ReactNode;
}

/**
 * Tracker — één blokje per periode, gekleurd naar status. De statuspagina-strook
 * voor uptime, builds of dagelijkse controles.
 */
export const Tracker = React.forwardRef<HTMLDivElement, TrackerProps>(function Tracker(
  { data, size = "md", startLabel, endLabel, label, emptyLabel = "Geen gegevens", className, ...rest },
  ref
) {
  const [actief, setActief] = React.useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div ref={ref} className={cn("[--lui-tracker-h:28px] grid gap-[7px] w-full", className)} {...rest}>
        <div className="grid place-items-center min-h-[120px] text-text-3 text-sm">{emptyLabel}</div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("[--lui-tracker-h:28px] grid gap-[7px] w-full", `${KLASSEN_TRACKER[String(size)] ?? ""}`, className)} {...rest}>
      <div className="flex gap-[2px] w-full" role="img" aria-label={label}>
        {data.map((blok, index) => (
          <span
            key={index}
            className="relative flex-1 min-w-[3px] h-[var(--lui-tracker-h)] rounded-[3px] bg-surface-3 [transition:opacity_var(--dur-fast),_transform_var(--dur-fast)] hover:opacity-[.8] hover:[transform:scaleY(1.08)] data-[tone=green]:bg-green data-[tone=amber]:bg-amber data-[tone=red]:bg-red data-[tone=accent]:bg-accent data-[tone=neutral]:bg-surface-3 motion-reduce:hover:[transform:none] [transform-origin:bottom] [animation:lui-tracker-in_.4s_var(--ease-out)_backwards] [animation-delay:calc(var(--i,_0)_*_12ms)]"
            data-tone={blok.tone}
            style={{ "--i": index, ...(blok.color ? { background: blok.color } : null) } as React.CSSProperties}
            onPointerEnter={() => setActief(index)}
            onPointerLeave={() => setActief((huidig) => (huidig === index ? null : huidig))}
          >
            {blok.label && <VisuallyHidden>{blok.label}</VisuallyHidden>}
            {actief === index && blok.tooltip !== undefined && (
              <span className="absolute bottom-[calc(100%_+_8px)] left-[50%] [transform:translateX(-50%)] z-[2] py-[5px] px-[9px] whitespace-nowrap border border-solid border-border rounded-sm bg-surface shadow-lg text-[12px] text-text pointer-events-none" role="tooltip">
                {blok.tooltip}
              </span>
            )}
          </span>
        ))}
      </div>
      {(startLabel || endLabel) && (
        <div className="flex justify-between text-xs text-text-3">
          <span>{startLabel}</span>
          <span>{endLabel}</span>
        </div>
      )}
    </div>
  );
});
