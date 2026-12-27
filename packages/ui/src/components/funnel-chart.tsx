"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface FunnelStage {
  id?: string;
  label: React.ReactNode;
  value: number;
  /** Extra tekst rechts, bv. "12 deals". */
  meta?: React.ReactNode;
}

export interface FunnelChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  stages: FunnelStage[];
  /** Zet een getal om naar tekst, bv. als bedrag. */
  format?: (value: number) => string;
  /** Toon het omzettingspercentage tussen twee stappen. */
  showConversion?: boolean;
  tone?: "accent" | "green" | "blue" | "violet" | "amber";
  /** Klik op een stap. */
  onSelect?: (stage: FunnelStage, index: number) => void;
  selected?: number;
  label?: string;
}

/**
 * FunnelChart — trechter van stappen (bv. lead → voorstel → onderhandeling → gewonnen). Elke
 * balk is zo breed als zijn waarde, met tussen de balken het percentage dat doorstroomt.
 */
export const FunnelChart = React.forwardRef<HTMLDivElement, FunnelChartProps>(function FunnelChart(
  { stages, format = (n) => new Intl.NumberFormat("nl-BE").format(n), showConversion = true, tone = "accent", onSelect, selected, label = "Trechter", className, ...rest },
  ref
) {
  const max = Math.max(1, ...stages.map((s) => s.value));
  return (
    <div ref={ref} className={cn("lui-funnel", className)} data-tone={tone} {...rest}>
      <ol className="lui-funnel-list" aria-label={label}>
        {stages.map((s, i) => {
          const breedte = Math.max(8, (s.value / max) * 100);
          const vorige = stages[i - 1];
          const conv = vorige && vorige.value > 0 ? Math.round((s.value / vorige.value) * 100) : null;
          const Tag = onSelect ? "button" : "div";
          return (
            <li key={s.id ?? i} className="lui-funnel-item" style={{ "--i": i } as React.CSSProperties}>
              {showConversion && conv !== null ? <span className="lui-funnel-conv">↓ {conv}%</span> : null}
              <Tag
                {...(onSelect ? { type: "button" as const, onClick: () => onSelect(s, i), "aria-pressed": selected === i } : {})}
                className="lui-funnel-row"
                data-selected={selected === i ? "" : undefined}
              >
                <span className="lui-funnel-label">{s.label}</span>
                <span className="lui-funnel-track">
                  <span className="lui-funnel-bar" style={{ width: `${breedte}%`, opacity: 1 - i * (0.5 / Math.max(1, stages.length - 1)) }} />
                </span>
                <span className="lui-funnel-value">{format(s.value)}{s.meta ? <small>{s.meta}</small> : null}</span>
              </Tag>
            </li>
          );
        })}
      </ol>
    </div>
  );
});
