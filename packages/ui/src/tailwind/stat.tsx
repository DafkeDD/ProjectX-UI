"use client";
import * as React from "react";
import { cn } from "./tw";
import { CountUp } from "./count-up";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_STAT_ICON: Record<string, string> = {
  "accent": "bg-accent-tint text-accent",
  "green": "bg-green-tint text-green",
  "amber": "bg-amber-tint text-amber",
  "red": "bg-red-tint text-red",
  "blue": "bg-blue-tint text-blue",
  "violet": "bg-violet-tint text-violet",
};

const KLASSEN_STAT_DELTA_2: Record<string, string> = {
  "up": "text-green",
  "down": "text-red",
  "label": "text-text-3 font-medium ml-[3px]",
};

export interface StatProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** Kleur van het icoonvlak. */
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet";
  /** Verandering t.o.v. vorige periode, bv. +12.4. */
  delta?: number;
  /** Tekst achter de delta, bv. "vs. vorige maand". */
  deltaLabel?: React.ReactNode;
  /** Kleine grafiek onderaan (bv. <Sparkline/>). */
  chart?: React.ReactNode;
  /** Telt het getal in `value` op zodra de tegel in beeld komt. Standaard aan. */
  countUp?: boolean;
}

/** Stat — KPI-tegel met waarde, icoon en trend. */
export const Stat = React.forwardRef<HTMLDivElement, StatProps>(function Stat(
  { label, value, icon, tone = "accent", delta, deltaLabel, chart, countUp = true, className, ...rest },
  ref
) {
  const direction = delta === undefined ? null : delta >= 0 ? "up" : "down";

  return (
    <div ref={ref} className={cn("bg-surface border border-solid border-border rounded-lg shadow-sm py-[18px] px-[20px] flex flex-col min-w-0", className)} {...rest}>
      <div className="flex items-center justify-between gap-[12px]">
        <span className="text-[13px] text-text-3 font-[550]">{label}</span>
        {icon && <span className={cn("grid place-items-center w-[34px] h-[34px] rounded-[9px] flex-none [&_svg]:w-[17px] [&_svg]:h-[17px]", `${KLASSEN_STAT_ICON[String(tone)] ?? ""}`)}>{icon}</span>}
      </div>
      <div className="text-[30px] font-bold tracking-[-0.03em] mt-[10px] leading-[1] text-text">{countUp ? <CountUp value={value} /> : value}</div>
      {direction && (
        <div className={cn("text-sm font-semibold mt-[7px] inline-flex items-center gap-[4px]", `${KLASSEN_STAT_DELTA_2[String(direction)] ?? ""}`)}>
          <Icon name={direction === "up" ? "arrowUp" : "arrowDown"} size={13} />
          {Math.abs(delta as number)}%
          {deltaLabel && <span className="text-text-3 font-medium ml-[3px]">{deltaLabel}</span>}
        </div>
      )}
      {chart && <div className="mt-[14px]">{chart}</div>}
    </div>
  );
});

/** Raster dat KPI-tegels netjes uitlijnt. */
export const StatGrid = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { min?: number }
>(function StatGrid({ min = 200, className, style, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn("grid gap-[16px]", className)}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, ...style }}
      {...rest}
    />
  );
});
