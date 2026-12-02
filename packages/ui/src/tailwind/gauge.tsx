"use client";
import * as React from "react";
import { cn } from "./tw";
import { CountUp } from "./count-up";
import { formatCompact } from "./chart-utils";

export interface GaugeThreshold {
  /** Vanaf welke waarde deze kleur geldt. */
  from: number;
  tone: "accent" | "green" | "amber" | "red";
}

export interface GaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  thickness?: number;
  /** Hoeveel graden de boog beslaat; 180 is een halve cirkel. */
  sweep?: number;
  label?: React.ReactNode;
  /** Tekst in het midden; standaard de waarde. */
  valueLabel?: React.ReactNode;
  unit?: React.ReactNode;
  tone?: "accent" | "green" | "amber" | "red";
  thresholds?: GaugeThreshold[];
  /** Streepje op een doelwaarde. */
  target?: number;
  /** Waardes bij het begin en het einde van de boog tonen. */
  showBounds?: boolean;
  /**
   * Kleurverloop over de boog in plaats van één kleur. true = blauw → groen → amber;
   * of geef zelf kleuren mee, bv. ["var(--violet)", "var(--accent)"].
   */
  gradient?: boolean | string[];
  /** Rond knopje op het einde van de gevulde boog. */
  knob?: boolean;
  formatValue?: (value: number) => string;
}

const TONEN: Record<string, string> = {
  accent: "var(--accent)",
  green: "var(--green)",
  amber: "var(--amber)",
  red: "var(--red)",
};

/** Punt op de boog bij een hoek in graden, gerekend vanaf links. */
function opBoog(cx: number, cy: number, r: number, hoek: number) {
  const rad = (hoek * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function boogPad(cx: number, cy: number, r: number, van: number, tot: number) {
  const start = opBoog(cx, cy, r, van);
  const eind = opBoog(cx, cy, r, tot);
  const groot = Math.abs(tot - van) > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${groot} 1 ${eind.x} ${eind.y}`;
}

/**
 * Gauge — halve of driekwart boog met één waarde in het midden. Kleurt mee met
 * drempels, precies zoals Meter, maar dan rond.
 */
export const Gauge = React.forwardRef<HTMLDivElement, GaugeProps>(function Gauge(
  {
    value,
    min = 0,
    max = 100,
    size = 180,
    thickness = 14,
    sweep = 220,
    label,
    valueLabel,
    unit,
    tone,
    thresholds,
    target,
    showBounds,
    gradient,
    knob,
    formatValue,
    className,
    ...rest
  },
  ref
) {
  const verloopId = `gauge-verloop-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const kleuren = gradient === true ? ["var(--blue)", "var(--green)", "var(--amber)"] : gradient || null;
  const bereik = max - min || 1;
  const deel = Math.min(Math.max((value - min) / bereik, 0), 1);

  const gekozen =
    tone ??
    (thresholds
      ? [...thresholds]
          .sort((a, b) => a.from - b.from)
          .reduce<GaugeThreshold["tone"]>(
            (huidig, drempel) => (value >= drempel.from ? drempel.tone : huidig),
            thresholds[0]?.tone ?? "accent"
          )
      : "accent");

  const start = 90 + (360 - sweep) / 2;
  const eind = start + sweep;
  const cx = size / 2;
  const straal = (size - thickness) / 2;

  /* De hoogte volgt het laagste punt van de boog, niet de hele cirkel; anders
     staat er onder een halve of driekwart boog een hoop lege ruimte. */
  const raaktOnderkant = (start <= 90 && eind >= 90) || (start <= 450 && eind >= 450);
  const laagste = raaktOnderkant
    ? 1
    : Math.max(Math.sin((start * Math.PI) / 180), Math.sin((eind * Math.PI) / 180));
  const hoogte = Math.ceil(cx + straal * laagste + thickness / 2 + 2);

  const opmaak = (waarde: number) => (formatValue ? formatValue(waarde) : formatCompact(waarde));
  const doelHoek = target !== undefined ? start + Math.min(Math.max((target - min) / bereik, 0), 1) * sweep : null;

  return (
    <div ref={ref} className={cn("inline-flex flex-col items-center", className)} {...rest}>
      <div className="relative [box-sizing:content-box] [&_svg]:block" style={{ width: size, height: hoogte, paddingBottom: showBounds ? 16 : 0 }}>
        <svg width={size} height={hoogte} viewBox={`0 0 ${size} ${hoogte}`} role="img" aria-hidden="true">
          {kleuren && (
            <defs>
              <linearGradient id={verloopId} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={size} y2={0}>
                {kleuren.map((kleur, i) => (
                  <stop key={i} offset={kleuren.length === 1 ? 0 : i / (kleuren.length - 1)} style={{ stopColor: kleur }} />
                ))}
              </linearGradient>
            </defs>
          )}
          <path
            d={boogPad(cx, cx, straal, start, eind)}
            className="[fill:none] stroke-surface-3 [stroke-linecap:round]"
            strokeWidth={thickness}
          />
          {deel > 0 && (
            <path
              d={boogPad(cx, cx, straal, start, start + deel * sweep)}
              className="[fill:none] [stroke-linecap:round] [transition:stroke_var(--dur)_var(--ease)] [stroke-dasharray:1] [animation:lui-draw_1.1s_var(--ease-out)_.1s_both]"
              pathLength={1}
              stroke={kleuren ? `url(#${verloopId})` : TONEN[gekozen]}
              strokeWidth={thickness}
            />
          )}
          {knob && (
            <circle
              cx={opBoog(cx, cx, straal, start + deel * sweep).x}
              cy={opBoog(cx, cx, straal, start + deel * sweep).y}
              r={thickness * 0.75 + 2}
              className="fill-surface [filter:drop-shadow(0_1px_3px_color-mix(in_srgb,_black_30%,_transparent))] [animation:lui-overlay-in_.3s_var(--ease)_1s_both]"
              stroke={kleuren ? kleuren[Math.min(kleuren.length - 1, Math.round(deel * (kleuren.length - 1)))] : TONEN[gekozen]}
              strokeWidth={Math.max(3, thickness * 0.45)}
            />
          )}
          {doelHoek !== null && (
            <line
              x1={opBoog(cx, cx, straal - thickness / 2 - 2, doelHoek).x}
              y1={opBoog(cx, cx, straal - thickness / 2 - 2, doelHoek).y}
              x2={opBoog(cx, cx, straal + thickness / 2 + 2, doelHoek).x}
              y2={opBoog(cx, cx, straal + thickness / 2 + 2, doelHoek).y}
              className="stroke-text [stroke-width:2] opacity-[.5] [animation:lui-overlay-in_.3s_var(--ease)_.9s_both]"
            />
          )}
        </svg>

        <div className="absolute [inset-inline:0] [transform:translateY(-38%)] flex flex-col items-center gap-[1px] pointer-events-none [animation:lui-rise_.4s_var(--ease-out)_.15s_both]" style={{ top: cx }}>
          <span className="text-[26px] font-bold tracking-[-0.02em] tabular-nums leading-[1.1]" style={{ color: kleuren ? "var(--text)" : TONEN[gekozen] }}>
            <CountUp value={valueLabel ?? opmaak(value)} />
            {unit}
          </span>
          {label && <span className="text-sm text-text-3">{label}</span>}
        </div>

        {showBounds && (
          <>
            <span
              className="absolute [transform:translateX(-50%)] text-xs text-text-3 tabular-nums"
              style={{ left: opBoog(cx, cx, straal, start).x, top: opBoog(cx, cx, straal, start).y + thickness }}
            >
              {opmaak(min)}
            </span>
            <span
              className="absolute [transform:translateX(-50%)] text-xs text-text-3 tabular-nums"
              style={{ left: opBoog(cx, cx, straal, eind).x, top: opBoog(cx, cx, straal, eind).y + thickness }}
            >
              {opmaak(max)}
            </span>
          </>
        )}
      </div>

      <span
        role="meter"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={typeof label === "string" ? label : undefined}
        className="absolute w-[1px] h-[1px] overflow-hidden [clip-path:inset(50%)]"
      />
    </div>
  );
});
