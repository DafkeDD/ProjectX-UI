"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" className="lui-battery-bolt">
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
      className={cn("lui-battery", className)}
      data-size={size}
      data-level={niveau}
      data-charging={charging ? "" : undefined}
      data-covered={doel >= 58 ? "" : undefined}
      role="img"
      aria-label={naam}
      style={{ ...style, ["--lui-battery-p" as string]: `${doel}%` }}
      {...rest}
    >
      <span className="lui-battery-body">
        <span className="lui-battery-fill" />
        <span className="lui-battery-text" aria-hidden="true">
          {charging && bliksem}
          {getoond}
          <small>%</small>
        </span>
      </span>
      <span className="lui-battery-cap" aria-hidden="true" />
    </div>
  );
});
