"use client";
import * as React from "react";
import { variants } from "../lib/variants";
import { cn } from "./tw";

const badge = variants({
  base: [
    "inline-flex items-center gap-[5px] h-[22px] px-[9px] rounded-full border border-transparent",
    "text-[12px] font-semibold tracking-[-0.005em] whitespace-nowrap",
    "[&_svg]:size-3 [&_svg]:flex-none",
  ],
  variants: {
    tone: {
      neutral: "bg-surface-3 text-text-2 border-border",
      accent: "bg-accent-tint text-accent-active border-accent-border",
      green: "bg-green-tint text-green border-green-border",
      amber: "bg-amber-tint text-amber border-amber-border",
      red: "bg-red-tint text-red border-red-border",
      blue: "bg-blue-tint text-blue border-blue-border",
      violet: "bg-violet-tint text-violet border-violet-border",
    },
    size: { sm: "h-[19px] px-[7px] text-[11px]", md: "" },
  },
  defaultVariants: { tone: "neutral", size: "md" },
});

export type BadgeTone = "neutral" | "accent" | "green" | "amber" | "red" | "blue" | "violet";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: "sm" | "md";
  /** Statusbolletje links van het label. */
  dot?: boolean;
  icon?: React.ReactNode;
  /** Laat het statusbolletje pulseren (bv. "live", "bezig"). */
  pulse?: boolean;
}

/** Badge — compact label voor status, categorie of telling. (Tailwind-versie) */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone, size, dot, icon, pulse, className, children, ...rest },
  ref
) {
  return (
    <span ref={ref} data-slot="badge" className={cn(badge({ tone, size }), className)} {...rest}>
      {dot && (
        <span
          data-pulse={pulse ? "" : undefined}
          aria-hidden="true"
          className={cn(
            "relative size-[7px] flex-none rounded-full bg-current",
            pulse && "after:absolute after:inset-0 after:rounded-[inherit] after:bg-current after:content-[''] after:animate-ping-soft"
          )}
        />
      )}
      {icon}
      {children}
    </span>
  );
});
