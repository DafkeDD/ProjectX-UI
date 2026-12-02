"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_INDICATOR: Record<string, string> = {
  "badge": "absolute z-[1] grid place-items-center min-w-[18px] h-[18px] py-0 px-[5px] rounded-full border-[2px] border-solid border-surface text-[10.5px] font-[800] leading-[1] tabular-nums [animation:lui-indicator-in_.4s_var(--ease-pop)_both] data-[pulse]:after:content-[''] data-[pulse]:after:absolute data-[pulse]:after:inset-[-2px] data-[pulse]:after:rounded-[inherit] data-[pulse]:after:bg-[color:inherit] data-[pulse]:after:z-[-1] data-[pulse]:after:[animation:lui-indicator-ping_1.6s_var(--ease-out)_infinite]",
  "dot": "min-w-[10px] w-[10px] h-[10px] p-0",
  "top-right": "top-0 right-0 [translate:40%_-40%]",
  "top-left": "top-0 left-0 [translate:-40%_-40%]",
  "bottom-right": "bottom-0 right-0 [translate:40%_40%]",
  "bottom-left": "bottom-0 left-0 [translate:-40%_40%]",
  "red": "bg-red text-[color:#fff]",
  "accent": "bg-accent text-accent-fg",
  "green": "bg-green text-[color:#fff]",
  "amber": "bg-amber text-[color:#fff]",
  "blue": "bg-blue text-[color:#fff]",
  "neutral": "bg-text-3 text-surface",
  "count": "inline-block [animation:lui-indicator-count_.35s_var(--ease-pop)_both]",
};

const KLASSEN_INDICATOR_2: Record<string, string> = {
  "badge": "absolute z-[1] grid place-items-center min-w-[18px] h-[18px] py-0 px-[5px] rounded-full border-[2px] border-solid border-surface text-[10.5px] font-[800] leading-[1] tabular-nums [animation:lui-indicator-in_.4s_var(--ease-pop)_both] data-[pulse]:after:content-[''] data-[pulse]:after:absolute data-[pulse]:after:inset-[-2px] data-[pulse]:after:rounded-[inherit] data-[pulse]:after:bg-[color:inherit] data-[pulse]:after:z-[-1] data-[pulse]:after:[animation:lui-indicator-ping_1.6s_var(--ease-out)_infinite]",
  "dot": "min-w-[10px] w-[10px] h-[10px] p-0",
  "top-right": "top-0 right-0 [translate:40%_-40%]",
  "top-left": "top-0 left-0 [translate:-40%_-40%]",
  "bottom-right": "bottom-0 right-0 [translate:40%_40%]",
  "bottom-left": "bottom-0 left-0 [translate:-40%_40%]",
  "red": "bg-red text-[color:#fff]",
  "accent": "bg-accent text-accent-fg",
  "green": "bg-green text-[color:#fff]",
  "amber": "bg-amber text-[color:#fff]",
  "blue": "bg-blue text-[color:#fff]",
  "neutral": "bg-text-3 text-surface",
  "count": "inline-block [animation:lui-indicator-count_.35s_var(--ease-pop)_both]",
};

export interface IndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Wat er in het hoekje komt: een getal, een stip of een klein icoon. */
  badge?: React.ReactNode;
  /** Hoek waar het hoekje hangt. */
  placement?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  tone?: "red" | "accent" | "green" | "amber" | "blue" | "neutral";
  /** Alleen een stip, zonder inhoud. */
  dot?: boolean;
  /** Verbergt het hoekje, bijvoorbeeld bij nul meldingen. */
  hidden?: boolean;
  /** Getallen boven dit maximum worden als "99+" getoond. */
  max?: number;
  label?: string;
  /** Zachte pulserende ring rond het hoekje, voor iets dat live is. */
  pulse?: boolean;
}

/**
 * Indicator — telbadge of stip op de hoek van iets anders: een knop, een
 * avatar, een tabblad.
 */
export const Indicator = React.forwardRef<HTMLSpanElement, IndicatorProps>(function Indicator(
  { badge, placement = "top-right", tone = "red", dot, hidden, max = 99, label, pulse, className, children, ...rest },
  ref
) {
  const inhoud =
    typeof badge === "number" && badge > max ? `${max}+` : badge;

  return (
    <span ref={ref} className={cn("relative inline-flex", className)} {...rest}>
      {children}
      {!hidden && (
        <span
          className={cn(
            "absolute z-[1] grid place-items-center min-w-[18px] h-[18px] py-0 px-[5px] rounded-full border-[2px] border-solid border-surface text-[10.5px] font-[800] leading-[1] tabular-nums [animation:lui-indicator-in_.4s_var(--ease-pop)_both] data-[pulse]:after:content-[''] data-[pulse]:after:absolute data-[pulse]:after:inset-[-2px] data-[pulse]:after:rounded-[inherit] data-[pulse]:after:bg-[color:inherit] data-[pulse]:after:z-[-1] data-[pulse]:after:[animation:lui-indicator-ping_1.6s_var(--ease-out)_infinite]",
            `${KLASSEN_INDICATOR[String(tone)] ?? ""}`,
            `${KLASSEN_INDICATOR_2[String(placement)] ?? ""}`,
            (dot || inhoud === undefined) && "min-w-[10px] w-[10px] h-[10px] p-0"
          )}
          aria-label={label}
          role={label ? "status" : undefined}
          aria-hidden={label ? undefined : true}
          data-pulse={pulse ? "" : undefined}
        >
          {/* Nieuwe waarde = nieuwe key, zodat het getal opnieuw binnen ploft. */}
          {!dot && inhoud !== undefined && (
            <span key={String(inhoud)} className="inline-block [animation:lui-indicator-count_.35s_var(--ease-pop)_both]">
              {inhoud}
            </span>
          )}
        </span>
      )}
    </span>
  );
});
