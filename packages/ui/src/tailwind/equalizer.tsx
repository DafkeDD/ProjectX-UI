"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("inline-flex items-end gap-[3px] h-[22px] text-accent data-[size=sm]:h-[14px] data-[size=sm]:gap-[2px] data-[size=lg]:h-[34px] data-[size=lg]:gap-[4px] [&>i]:block [&>i]:w-[3px] [&>i]:h-full [&>i]:rounded-[2px] [&>i]:bg-current [&>i]:[transform-origin:bottom] [&>i]:[transform:scaleY(.2)] [&>i]:[transition:transform_var(--dur-slow)_var(--ease-out)] data-[size=lg]:[&>i]:w-[5px] data-[playing]:[&>i]:[animation:lui-eq-dans_var(--d,_.8s)_ease-in-out_infinite_alternate] data-[playing]:[&>i]:[animation-delay:calc(var(--i)_*_-.17s)] motion-reduce:data-[playing]:[&>i]:[animation:none] motion-reduce:data-[playing]:[&>i]:[transform:scaleY(.6)]", className)}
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
