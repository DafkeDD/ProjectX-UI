"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
    <div ref={ref} className={cn("lui-rings", className)} {...rest}>
      <div className="lui-rings-figure" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          {rings.map((ring, i) => {
            const r = midden - thickness / 2 - i * (thickness + gap);
            if (r <= thickness / 2) return null;
            const omtrek = 2 * Math.PI * r;
            const deel = ring.goal > 0 ? Math.max(0, ring.value / ring.goal) : 0;
            const vol = Math.min(deel, 1);
            const toon = ring.tone ?? TONEN[i % TONEN.length];
            return (
              <g key={ring.label} className={`lui-rings-ring lui-rings-${toon}`}>
                <circle cx={midden} cy={midden} r={r} fill="none" strokeWidth={thickness} className="lui-rings-track" />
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
                  className="lui-rings-bar"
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
                    className="lui-rings-bar lui-rings-extra"
                    style={{ transitionDelay: `${i * 120 + 500}ms` }}
                  />
                )}
              </g>
            );
          })}
        </svg>
        {children && <div className="lui-rings-center">{children}</div>}
      </div>
      {legend ? (
        <ul className="lui-rings-legend">
          {rings.map((ring, i) => (
            <li key={ring.label} className={`lui-rings-${ring.tone ?? TONEN[i % TONEN.length]}`}>
              <span className="lui-rings-dot" aria-hidden="true" />
              <span className="lui-rings-label">{ring.label}</span>
              <span className="lui-rings-value">
                {getal.format(ring.value)}
                <span className="lui-rings-goal">
                  {" "}/ {getal.format(ring.goal)}
                  {ring.unit ? ` ${ring.unit}` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="lui-sr-only">
          {rings.map((ring) => `${ring.label}: ${getal.format(ring.value)} van ${getal.format(ring.goal)}${ring.unit ? ` ${ring.unit}` : ""}`).join(", ")}
        </span>
      )}
    </div>
  );
});
