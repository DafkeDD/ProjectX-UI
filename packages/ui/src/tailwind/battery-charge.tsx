"use client";
import * as React from "react";
import { cn } from "./tw";

export interface BatteryChargeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lading van 0 tot 100. */
  value: number;
  /** Toont het bliksemschichtje en een zachte puls. */
  charging?: boolean;
  /** Onder deze waarde kleurt de batterij rood. */
  low?: number;
  size?: "sm" | "md" | "lg";
  /** Naam voor schermlezers; {value} wordt het percentage. */
  label?: string;
  chargingLabel?: string;
}

const bliksem = (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className="[animation:lui-battery-bolt_.5s_var(--ease-pop)] motion-reduce:[animation:none]">
    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" fill="currentColor" />
  </svg>
);

/**
 * BatteryCharge — een batterij die zich vult tot de waarde, met een teller die meeloopt.
 * Effen kleuren: rood als hij bijna leeg is, groen als hij vol is, anders de accentkleur.
 */
export const BatteryCharge = React.forwardRef<HTMLDivElement, BatteryChargeProps>(function BatteryCharge(
  { value, charging = false, low = 20, size = "md", label = "Batterij {value}%", chargingLabel = "aan het laden", className, style, ...rest },
  ref
) {
  const doel = Math.max(0, Math.min(100, Math.round(value)));
  const [getoond, setGetoond] = React.useState(doel);
  const vorige = React.useRef(doel);

  React.useEffect(() => {
    const van = vorige.current;
    vorige.current = doel;
    if (van === doel) return;
    const stil = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (stil || typeof requestAnimationFrame === "undefined") return setGetoond(doel);
    const begin = performance.now();
    const duur = 700;
    let id = 0;
    const stap = (nu: number) => {
      const t = Math.min(1, (nu - begin) / duur);
      const e = 1 - Math.pow(1 - t, 3);
      setGetoond(Math.round(van + (doel - van) * e));
      if (t < 1) id = requestAnimationFrame(stap);
    };
    id = requestAnimationFrame(stap);
    return () => cancelAnimationFrame(id);
  }, [doel]);

  const niveau = doel <= low ? "low" : doel >= 100 ? "full" : "mid";
  const naam = label.replace("{value}", String(doel)) + (charging ? `, ${chargingLabel}` : "");

  return (
    <div
      ref={ref}
      className={cn("ui-battery [--lui-battery-kleur:var(--accent)] [--lui-battery-h:56px] [--lui-battery-w:116px] inline-flex items-center gap-[3px] text-text data-[size=sm]:[--lui-battery-h:30px] data-[size=sm]:[--lui-battery-w:64px] data-[size=lg]:[--lui-battery-h:76px] data-[size=lg]:[--lui-battery-w:156px] data-[level=low]:[--lui-battery-kleur:var(--red)] data-[level=full]:[--lui-battery-kleur:var(--green)]", className)}
      data-size={size}
      data-level={niveau}
      data-charging={charging ? "" : undefined}
      data-covered={doel >= 58 ? "" : undefined}
      role="img"
      aria-label={naam}
      style={{ ...style, ["--lui-battery-p" as string]: `${doel}%` }}
      {...rest}
    >
      <span className="relative grid place-items-center w-[var(--lui-battery-w)] h-[var(--lui-battery-h)] rounded-[calc(var(--lui-battery-h)_*_.3)] bg-surface-2 border-[2px] border-solid border-border overflow-hidden">
        <span className="absolute inset-[0_auto_0_0] w-[var(--lui-battery-p)] bg-[color:var(--lui-battery-kleur)] [transition:width_.7s_var(--ease-out),_background_var(--dur)_var(--ease)] [.ui-battery[data-charging]_&]:[animation:lui-battery-puls_1.6s_var(--ease)_infinite] motion-reduce:[transition:none] motion-reduce:[animation:none]!" />
        <span className="relative inline-flex items-center gap-[2px] text-[length:calc(var(--lui-battery-h)_*_.4)] font-[800] tabular-nums tracking-[-.02em] text-text [transition:color_var(--dur)_var(--ease)] [.ui-battery[data-covered]_&]:text-accent-fg [&_small]:text-[.55em] [&_small]:font-bold [&_small]:mt-[.25em]" aria-hidden="true">
          {charging && bliksem}
          {getoond}
          <small>%</small>
        </span>
      </span>
      <span className="w-[calc(var(--lui-battery-h)_*_.12)] h-[calc(var(--lui-battery-h)_*_.38)] rounded-[0_4px_4px_0] bg-border-strong [.ui-battery[data-level='full']_&]:bg-green" aria-hidden="true" />
    </div>
  );
});
