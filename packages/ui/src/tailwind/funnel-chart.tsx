"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div ref={ref} className={cn("[--lui-fn:var(--accent)] w-full data-[tone=green]:[--lui-fn:var(--green)] data-[tone=blue]:[--lui-fn:var(--blue)] data-[tone=violet]:[--lui-fn:var(--violet)] data-[tone=amber]:[--lui-fn:var(--amber)]", className)} data-tone={tone} {...rest}>
      <ol className="grid gap-[4px] m-0 p-0 list-none" aria-label={label}>
        {stages.map((s, i) => {
          const breedte = Math.max(8, (s.value / max) * 100);
          const vorige = stages[i - 1];
          const conv = vorige && vorige.value > 0 ? Math.round((s.value / vorige.value) * 100) : null;
          const Tag = onSelect ? "button" : "div";
          return (
            <li key={s.id ?? i} className="grid [justify-items:center] gap-[4px]" style={{ "--i": i } as React.CSSProperties}>
              {showConversion && conv !== null ? <span className="text-[11px] font-semibold text-text-3 tabular-nums">↓ {conv}%</span> : null}
              <Tag
                {...(onSelect ? { type: "button" as const, onClick: () => onSelect(s, i), "aria-pressed": selected === i } : {})}
                className="grid grid-cols-[minmax(80px,_140px)_1fr_minmax(70px,_auto)] items-center gap-[12px] w-full py-[4px] px-[6px] border-0 rounded-md bg-transparent text-text text-left [button&]:cursor-pointer [button&:hover]:bg-surface-2 data-[selected]:bg-surface-2 [button&:focus-visible]:outline-none [button&:focus-visible]:shadow-ring"
                data-selected={selected === i ? "" : undefined}
              >
                <span className="text-[13px] font-semibold text-text-2 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{s.label}</span>
                <span className="flex justify-center h-[30px]">
                  <span className="block h-full rounded-sm bg-[color:var(--lui-fn)] [transition:width_var(--dur-slow)_var(--ease-out)] [animation:lui-funnel-groei_.6s_var(--ease-out)_both] [animation-delay:calc(var(--i)_*_70ms)] motion-reduce:[animation:none]" style={{ width: `${breedte}%`, opacity: 1 - i * (0.5 / Math.max(1, stages.length - 1)) }} />
                </span>
                <span className="grid [justify-items:end] text-[13.5px] font-bold tabular-nums [&_small]:text-[11px] [&_small]:font-medium [&_small]:text-text-3">{format(s.value)}{s.meta ? <small>{s.meta}</small> : null}</span>
              </Tag>
            </li>
          );
        })}
      </ol>
    </div>
  );
});
