"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_RINGS: Record<string, string> = {
  "red": "[--lui-rings-c:var(--red)]",
  "green": "[--lui-rings-c:var(--green)]",
  "blue": "[--lui-rings-c:var(--blue)]",
  "amber": "[--lui-rings-c:var(--amber)]",
  "violet": "[--lui-rings-c:var(--violet)]",
  "accent": "[--lui-rings-c:var(--accent)]",
  "figure": "relative flex-none [&_svg]:block",
  "track": "[stroke:color-mix(in_srgb,_var(--lui-rings-c)_16%,_transparent)]",
  "bar": "[stroke:var(--lui-rings-c)] [transition:stroke-dashoffset_1.1s_var(--ease-out)] motion-reduce:[transition:none]",
  "extra": "[stroke:color-mix(in_srgb,_var(--lui-rings-c)_70%,_var(--text))]",
  "center": "absolute inset-0 grid place-items-center [align-content:center] gap-0 text-center text-sm text-text-2",
  "legend": "grid gap-[8px] m-0 p-0 list-none text-sm [&_li]:grid [&_li]:grid-cols-[auto_1fr] [&_li]:gap-x-[8px] [&_li]:items-center",
  "dot": "w-[8px] h-[8px] rounded-full bg-[color:var(--lui-rings-c)]",
  "label": "text-text-2",
  "value": "[grid-column:2] font-[650] tabular-nums",
  "goal": "font-[450] text-text-3",
};

const KLASSEN_RINGS_2: Record<string, string> = {
  "red": "[--lui-rings-c:var(--red)]",
  "green": "[--lui-rings-c:var(--green)]",
  "blue": "[--lui-rings-c:var(--blue)]",
  "amber": "[--lui-rings-c:var(--amber)]",
  "violet": "[--lui-rings-c:var(--violet)]",
  "accent": "[--lui-rings-c:var(--accent)]",
  "figure": "relative flex-none [&_svg]:block",
  "track": "[stroke:color-mix(in_srgb,_var(--lui-rings-c)_16%,_transparent)]",
  "bar": "[stroke:var(--lui-rings-c)] [transition:stroke-dashoffset_1.1s_var(--ease-out)] motion-reduce:[transition:none]",
  "extra": "[stroke:color-mix(in_srgb,_var(--lui-rings-c)_70%,_var(--text))]",
  "center": "absolute inset-0 grid place-items-center [align-content:center] gap-0 text-center text-sm text-text-2",
  "legend": "grid gap-[8px] m-0 p-0 list-none text-sm [&_li]:grid [&_li]:grid-cols-[auto_1fr] [&_li]:gap-x-[8px] [&_li]:items-center",
  "dot": "w-[8px] h-[8px] rounded-full bg-[color:var(--lui-rings-c)]",
  "label": "text-text-2",
  "value": "[grid-column:2] font-[650] tabular-nums",
  "goal": "font-[450] text-text-3",
};

export interface ActivityRing {
  label: string;
  value: number;
  /** Doel; de ring is vol op 100 % en loopt daarna een tweede ronde. */
  goal: number;
  /** Tekst bij de waarde in de legende, bv. "stappen" of "kcal". */
  unit?: string;
  tone?: "red" | "green" | "blue" | "amber" | "violet" | "accent";
}

export interface ActivityRingsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Van buiten naar binnen. */
  rings: ActivityRing[];
  size?: number;
  thickness?: number;
  /** Ruimte tussen de ringen. */
  gap?: number;
  /** Legende naast de ringen. */
  legend?: boolean;
  /** Inhoud in het midden. */
  children?: React.ReactNode;
  locale?: string;
}

const TONEN: NonNullable<ActivityRing["tone"]>[] = ["red", "green", "blue", "amber", "violet", "accent"];

/**
 * ActivityRings — concentrische voortgangsringen zoals in een gezondheidsapp (bewegen, sporten,
 * staan). Elke ring loopt naar zijn doel en tekent zich bij het tonen.
 */
export const ActivityRings = React.forwardRef<HTMLDivElement, ActivityRingsProps>(function ActivityRings(
  { rings, size = 140, thickness = 14, gap = 4, legend = true, locale = "nl-BE", children, className, ...rest },
  ref
) {
  const [getekend, setGetekend] = React.useState(false);
  React.useEffect(() => {
    const id = window.requestAnimationFrame(() => setGetekend(true));
    return () => window.cancelAnimationFrame(id);
  }, []);
  const getal = new Intl.NumberFormat(locale);
  const midden = size / 2;

  return (
    <div ref={ref} className={cn("inline-flex items-center gap-[20px] flex-wrap text-text", className)} {...rest}>
      <div className="relative flex-none [&_svg]:block" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          {rings.map((ring, i) => {
            const r = midden - thickness / 2 - i * (thickness + gap);
            if (r <= thickness / 2) return null;
            const omtrek = 2 * Math.PI * r;
            const deel = ring.goal > 0 ? Math.max(0, ring.value / ring.goal) : 0;
            const vol = Math.min(deel, 1);
            const toon = ring.tone ?? TONEN[i % TONEN.length];
            return (
              <g key={ring.label} className={` ${KLASSEN_RINGS[String(toon)] ?? ""}`}>
                <circle cx={midden} cy={midden} r={r} fill="none" strokeWidth={thickness} className="[stroke:color-mix(in_srgb,_var(--lui-rings-c)_16%,_transparent)]" />
                <circle
                  cx={midden}
                  cy={midden}
                  r={r}
                  fill="none"
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  strokeDasharray={omtrek}
                  strokeDashoffset={getekend ? omtrek * (1 - vol) : omtrek}
                  transform={`rotate(-90 ${midden} ${midden})`}
                  className="[stroke:var(--lui-rings-c)] [transition:stroke-dashoffset_1.1s_var(--ease-out)] motion-reduce:[transition:none]"
                  style={{ transitionDelay: `${i * 120}ms` }}
                />
                {deel > 1 && (
                  // Boven het doel: een tweede ronde in een donkerdere tint.
                  <circle
                    cx={midden}
                    cy={midden}
                    r={r}
                    fill="none"
                    strokeWidth={thickness}
                    strokeLinecap="round"
                    strokeDasharray={omtrek}
                    strokeDashoffset={getekend ? omtrek * (1 - Math.min(deel - 1, 1)) : omtrek}
                    transform={`rotate(-90 ${midden} ${midden})`}
                    className="[transition:stroke-dashoffset_1.1s_var(--ease-out)] motion-reduce:[transition:none] [stroke:color-mix(in_srgb,_var(--lui-rings-c)_70%,_var(--text))]"
                    style={{ transitionDelay: `${i * 120 + 500}ms` }}
                  />
                )}
              </g>
            );
          })}
        </svg>
        {children && <div className="absolute inset-0 grid place-items-center [align-content:center] gap-0 text-center text-sm text-text-2">{children}</div>}
      </div>
      {legend ? (
        <ul className="grid gap-[8px] m-0 p-0 list-none text-sm [&_li]:grid [&_li]:grid-cols-[auto_1fr] [&_li]:gap-x-[8px] [&_li]:items-center">
          {rings.map((ring, i) => (
            <li key={ring.label} className={`${KLASSEN_RINGS_2[String(ring.tone ?? TONEN[i % TONEN.length])] ?? ""}`}>
              <span className="w-[8px] h-[8px] rounded-full bg-[color:var(--lui-rings-c)]" aria-hidden="true" />
              <span className="text-text-2">{ring.label}</span>
              <span className="[grid-column:2] font-[650] tabular-nums">
                {getal.format(ring.value)}
                <span className="font-[450] text-text-3">
                  {" "}/ {getal.format(ring.goal)}
                  {ring.unit ? ` ${ring.unit}` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">
          {rings.map((ring) => `${ring.label}: ${getal.format(ring.value)} van ${getal.format(ring.goal)}${ring.unit ? ` ${ring.unit}` : ""}`).join(", ")}
        </span>
      )}
    </div>
  );
});
