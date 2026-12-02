"use client";
import * as React from "react";
import { cn } from "./tw";
import { CountUp } from "./count-up";

export interface MeterThreshold {
  /** Vanaf welke waarde deze toon geldt. */
  from: number;
  tone: "accent" | "green" | "amber" | "red";
}

export interface MeterProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  min?: number;
  max?: number;
  label?: React.ReactNode;
  /** Tekst rechts; standaard de waarde met eenheid. */
  valueLabel?: React.ReactNode;
  unit?: React.ReactNode;
  /** Vaste toon; laat weg om de drempels te gebruiken. */
  tone?: "accent" | "green" | "amber" | "red";
  /** Drempels van laag naar hoog, bv. [{from:0,tone:"green"},{from:70,tone:"amber"}]. */
  thresholds?: MeterThreshold[];
  size?: "sm" | "md" | "lg";
  /** Streepje op de balk, bv. een doel of limiet. */
  marker?: number;
  markerLabel?: React.ReactNode;
}

/**
 * Meter — een waarde binnen een bereik, zoals schijfruimte of belasting. Anders
 * dan Progress gaat het hier niet om voortgang maar om een toestand, dus komt
 * er ook een kleur bij de drempel die je meegeeft.
 */
export const Meter = React.forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    value,
    min = 0,
    max = 100,
    label,
    valueLabel,
    unit,
    tone,
    thresholds,
    size = "md",
    marker,
    markerLabel,
    className,
    ...rest
  },
  ref
) {
  const bereik = Math.max(max - min, 1);
  const deel = Math.min(Math.max((value - min) / bereik, 0), 1);

  const gekozen =
    tone ??
    (thresholds
      ? [...thresholds].sort((a, b) => a.from - b.from).reduce<MeterThreshold["tone"]>(
          (huidig, drempel) => (value >= drempel.from ? drempel.tone : huidig),
          thresholds[0]?.tone ?? "accent"
        )
      : "accent");

  return (
    <div
      ref={ref}
      data-size={size}
      data-tone={gekozen}
      className={cn("ui-meter [--lui-meter-color:var(--accent)] grid gap-[6px] w-full data-[tone=green]:[--lui-meter-color:var(--green)] data-[tone=amber]:[--lui-meter-color:var(--amber)] data-[tone=red]:[--lui-meter-color:var(--red)]", className)}
      {...rest}
    >
      {(label || valueLabel || unit) && (
        <div className="flex items-baseline justify-between gap-[12px]">
          {label && <span className="text-sm text-text-2 font-[550]">{label}</span>}
          <span className="text-sm font-[650] text-[color:var(--lui-meter-color)] tabular-nums">
            <CountUp value={valueLabel ?? value} />
            {unit}
          </span>
        </div>
      )}
      <div
        role="meter"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={typeof label === "string" ? label : undefined}
        className="relative h-[8px] rounded-full bg-surface-3 [.ui-meter[data-size='sm']_&]:h-[5px] [.ui-meter[data-size='lg']_&]:h-[12px]"
      >
        <span className="block h-full rounded-full bg-[color:var(--lui-meter-color)] [transition:width_var(--dur-slow)_var(--ease),_background_var(--dur)_var(--ease)] [transform-origin:left] [animation:lui-fill-x_.8s_var(--ease-out)_both] [[dir='rtl']_&]:[transform-origin:right]" style={{ width: `${deel * 100}%` }} />
        {marker !== undefined && (
          <span
            className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-text rounded-full opacity-[.55] [animation:lui-overlay-in_.3s_var(--ease)_.6s_both]"
            style={{ insetInlineStart: `${Math.min(Math.max((marker - min) / bereik, 0), 1) * 100}%` }}
            title={typeof markerLabel === "string" ? markerLabel : undefined}
            aria-hidden="true"
          />
        )}
      </div>
      {marker !== undefined && markerLabel ? (
        <div className="relative h-[14px]">
          <span
            className="absolute top-0 [transform:translateX(-50%)] text-xs text-text-3 whitespace-nowrap"
            style={{ insetInlineStart: `${Math.min(Math.max((marker - min) / bereik, 0), 1) * 100}%` }}
          >
            {markerLabel}
          </span>
        </div>
      ) : null}
    </div>
  );
});
