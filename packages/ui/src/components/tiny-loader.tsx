"use client";
import * as React from "react";
import { cn } from "../lib/cn";

/** Alle varianten per groep, zoals in de "Tiny details"-set. */
export const TINY_LOADER_GROUPS = {
  loaders: ["sweep", "chase", "orbit", "split", "spinner", "trail", "dash", "spark"],
  dots: ["wave", "fade", "steps", "scale", "merge", "trio", "shuffle", "switch"],
  pulses: ["pulse", "bloom", "hollow", "zoom", "halo", "beat", "ripple", "echo"],
  bounce: ["bounce", "drop", "hop", "float", "squash", "flip", "roll", "twin"],
  signals: ["wifi", "battery", "signal", "radar", "broadcast"],
} as const;

export type TinyLoaderVariant = (typeof TINY_LOADER_GROUPS)[keyof typeof TINY_LOADER_GROUPS][number];

/** Aantal elementjes per variant. */
const STUKS: Record<TinyLoaderVariant, number> = {
  sweep: 1, chase: 1, orbit: 2, split: 2, spinner: 8, trail: 3, dash: 1, spark: 8,
  wave: 3, fade: 3, steps: 3, scale: 3, merge: 2, trio: 3, shuffle: 3, switch: 2,
  pulse: 1, bloom: 2, hollow: 1, zoom: 1, halo: 2, beat: 1, ripple: 3, echo: 2,
  bounce: 2, drop: 2, hop: 1, float: 2, squash: 2, flip: 1, roll: 1, twin: 2,
  wifi: 4, battery: 2, signal: 4, radar: 2, broadcast: 3,
};

export const TINY_LOADER_VARIANTS = Object.keys(STUKS) as TinyLoaderVariant[];

export interface TinyLoaderProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: TinyLoaderVariant;
  /** Grootte in pixels (vierkant). */
  size?: number;
  tone?: "accent" | "current" | "green" | "amber" | "red" | "blue" | "violet";
  /** Naam voor schermlezers. */
  label?: string;
}

/**
 * TinyLoader — 37 kleine laad- en signaalanimaties in één component: spinners, puntjes,
 * pulsen, stuiterballetjes en signalen (wifi, batterij, radar …). Kies er een met variant.
 */
export const TinyLoader = React.forwardRef<HTMLSpanElement, TinyLoaderProps>(function TinyLoader(
  { variant = "sweep", size = 24, tone = "accent", label = "Laden", className, style, ...rest },
  ref
) {
  const n = STUKS[variant] ?? 1;
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className={cn("lui-tiny", className)}
      data-v={variant}
      data-tone={tone}
      style={{ "--lui-tiny-s": `${size}px`, ...style } as React.CSSProperties}
      {...rest}
    >
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--i": i } as React.CSSProperties} />
      ))}
    </span>
  );
});
