"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_PULSE: Record<string, string> = {
  "still": "after:[animation:none] after:hidden",
  "green": "[--lui-pulse-color:var(--green)]",
  "amber": "[--lui-pulse-color:var(--amber)]",
  "red": "[--lui-pulse-color:var(--red)]",
  "accent": "[--lui-pulse-color:var(--accent)]",
  "blue": "[--lui-pulse-color:var(--blue)]",
  "neutral": "[--lui-pulse-color:var(--text-3)]",
};

export interface PulseDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "green" | "amber" | "red" | "accent" | "blue" | "neutral";
  size?: number;
  /** Zet de kloppende animatie uit; de halo blijft. */
  still?: boolean;
  label?: string;
}

/** PulseDot — statusbolletje met halo, voor "live", "bezet" of "online". */
export const PulseDot = React.forwardRef<HTMLSpanElement, PulseDotProps>(function PulseDot(
  { tone = "green", size = 9, still, label, className, style, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      role={label ? "status" : undefined}
      aria-label={label}
      className={cn("[--lui-pulse-color:var(--green)] relative inline-block flex-none rounded-full bg-[color:var(--lui-pulse-color)] shadow-[0_0_0_3px_color-mix(in_srgb,_var(--lui-pulse-color)_18%,_transparent)] after:content-[''] after:absolute after:inset-0 after:rounded-[inherit] after:bg-[color:var(--lui-pulse-color)] after:[animation:lui-pulse_1.8s_var(--ease-out)_infinite]", `${KLASSEN_PULSE[String(tone)] ?? ""}`, still && "after:[animation:none] after:hidden", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    />
  );
});
