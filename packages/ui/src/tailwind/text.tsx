"use client";
import * as React from "react";
import { variants } from "../lib/variants";
import { cn } from "./tw";

const HEADING = "font-[650] leading-[1.15] tracking-[-0.02em]";

const text = variants({
  base: "m-0 text-base leading-[1.6] text-text",
  variants: {
    variant: {
      display: "text-3xl font-bold leading-[1.1] tracking-[-0.03em]",
      h1: ["text-2xl", HEADING],
      h2: ["text-xl", HEADING],
      h3: ["text-lg", HEADING],
      body: "",
      small: "text-sm",
      caption: "text-xs leading-[1.45] text-text-3",
      eyebrow: "text-[12px] font-[650] uppercase tracking-[.09em] text-text-3",
      mono: "font-mono text-sm",
    },
    tone: {
      default: "",
      muted: "text-text-2",
      subtle: "text-text-3",
      accent: "text-accent",
      green: "text-green",
      amber: "text-amber",
      red: "text-red",
      inverse: "text-text-inv",
    },
    weight: { regular: "", medium: "font-medium", semibold: "font-[650]", bold: "font-[750]" },
    align: { left: "", center: "text-center", right: "text-right" },
    truncate: { true: "truncate", false: "" },
  },
  defaultVariants: { variant: "body", tone: "default", weight: "regular", align: "left", truncate: false },
});

export type TextVariant =
  | "display" | "h1" | "h2" | "h3" | "body" | "small" | "caption" | "eyebrow" | "mono";
export type TextTone =
  | "default" | "muted" | "subtle" | "accent" | "green" | "amber" | "red" | "inverse";

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  /** Grootte en gewicht; kiest ook een passend element als je `as` weglaat. */
  variant?: TextVariant;
  tone?: TextTone;
  weight?: "regular" | "medium" | "semibold" | "bold";
  align?: "left" | "center" | "right";
  /** Kapt één regel af met drie puntjes. */
  truncate?: boolean;
  /** Kapt af na zoveel regels; overschrijft `truncate`. */
  lines?: number;
  /** Eigen element, bv. "span", "label" of "h2". */
  as?: React.ElementType;
}

const ELEMENT: Record<TextVariant, React.ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  body: "p",
  small: "p",
  caption: "span",
  eyebrow: "span",
  mono: "span",
};

/** Text — één component voor alle tekst, met kleuren en maten uit de tokens. (Tailwind-versie) */
export const Text = React.forwardRef<HTMLElement, TextProps>(function Text(
  { variant = "body", tone, weight, align, truncate, lines, as, className, style, ...rest },
  ref
) {
  const Comp = (as ?? ELEMENT[variant]) as React.ElementType;

  return (
    <Comp
      ref={ref}
      className={cn(text({ variant, tone, weight, align, truncate: truncate && !lines }), lines && "line-clamp-[var(--lines)]", className)}
      style={lines ? ({ "--lines": lines, ...style } as React.CSSProperties) : style}
      {...rest}
    />
  );
});
