"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface EqualizerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Speelt de muziek? Uit laat de balkjes zakken tot een lage rust-stand. */
  playing?: boolean;
  /** Aantal balkjes (3 tot 9). */
  bars?: number;
  size?: "sm" | "md" | "lg";
  /** Naam voor schermlezers. */
  label?: string;
}

/**
 * Equalizer — dansende balkjes die tonen dat er geluid speelt. Elk balkje heeft een eigen
 * ritme; staat playing uit, dan zakken ze rustig naar een lage stand.
 */
export const Equalizer = React.forwardRef<HTMLSpanElement, EqualizerProps>(function Equalizer(
  { playing = true, bars = 5, size = "md", label, className, ...rest },
  ref
) {
  const n = Math.min(9, Math.max(3, Math.round(bars)));
  return (
    <span
      ref={ref}
      role="img"
      aria-label={label ?? (playing ? "Geluid speelt" : "Gepauzeerd")}
      className={cn("lui-eq", className)}
      data-size={size}
      data-playing={playing ? "" : undefined}
      {...rest}
    >
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--i": i, "--d": `${0.72 + ((i * 37) % 5) * 0.11}s` } as React.CSSProperties} />
      ))}
    </span>
  );
});
