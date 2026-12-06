"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export type SleepStage = "awake" | "rem" | "light" | "deep";

export interface SleepSegment {
  stage: SleepStage;
  /** Duur van dit stuk in minuten. De stukken volgen elkaar op. */
  minutes: number;
}

export interface SleepChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** De nacht als opeenvolgende stukken. */
  segments: SleepSegment[];
  /** Begin van de nacht, "23:04". */
  start?: string;
  /** Namen van de fasen. */
  labels?: Partial<Record<SleepStage, string>>;
  /** Tegels per fase met totaal en percentage. */
  summary?: boolean;
  /** De nacht als één gekleurde balk onderaan. */
  overview?: boolean;
  /** Hoogte van de grafiek in px. */
  height?: number;
}

const FASEN: SleepStage[] = ["awake", "rem", "light", "deep"];
const NAMEN: Record<SleepStage, string> = { awake: "Wakker", rem: "REM", light: "Licht", deep: "Diep" };

/** 452 → "7u 32m". */
export function formatSleepDuration(minuten: number) {
  const u = Math.floor(minuten / 60);
  const m = Math.round(minuten % 60);
  return u ? `${u}u${m ? ` ${m}m` : ""}` : `${m}m`;
}

function naarMinuten(tijd: string) {
  const [u, m] = tijd.split(":").map(Number);
  return (u || 0) * 60 + (m || 0);
}

function klok(minuten: number) {
  const t = ((Math.round(minuten) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/**
 * SleepChart — de slaapfasen door de nacht: wakker, REM, licht en diep op vier rijen,
 * met uurmarkeringen, tegels per fase en de nacht als één balk.
 */
export const SleepChart = React.forwardRef<HTMLDivElement, SleepChartProps>(function SleepChart(
  { segments, start = "23:00", labels, summary = true, overview = true, height = 168, className, style, ...rest },
  ref
) {
  const naam = { ...NAMEN, ...labels };
  const totaal = segments.reduce((som, s) => som + s.minutes, 0) || 1;
  const begin = naarMinuten(start);
  const perFase = FASEN.map((fase) => ({
    fase,
    minuten: segments.filter((s) => s.stage === fase).reduce((som, s) => som + s.minutes, 0),
  }));
  const geslapen = totaal - (perFase[0]?.minuten ?? 0);

  // Uurmarkeringen op elk vol uur binnen de nacht.
  const uren: Array<{ pos: number; label: string }> = [];
  for (let m = Math.ceil(begin / 60) * 60; m <= begin + totaal; m += 60) {
    uren.push({ pos: ((m - begin) / totaal) * 100, label: klok(m).slice(0, 2) });
  }
  const stap = uren.length > 9 ? 2 : 1;

  let loper = 0;
  const blokken = segments.map((s, index) => {
    const links = (loper / totaal) * 100;
    const van = begin + loper;
    loper += s.minutes;
    return { ...s, index, links, breed: (s.minutes / totaal) * 100, van };
  });

  const beschrijving =
    `${formatSleepDuration(geslapen)} geslapen, ${klok(begin)} tot ${klok(begin + totaal)}. ` +
    perFase.map((p) => `${naam[p.fase]} ${formatSleepDuration(p.minuten)}`).join(", ") +
    ".";

  return (
    <div ref={ref} className={cn("lui-sleep", className)} style={style} {...rest}>
      <div className="lui-sleep-chart" role="img" aria-label={beschrijving}>
        <div className="lui-sleep-rows" style={{ height }}>
          {FASEN.map((fase) => (
            <div key={fase} className="lui-sleep-row" data-stage={fase}>
              <span className="lui-sleep-rowlabel">{naam[fase]}</span>
              <div className="lui-sleep-lane">
                {blokken
                  .filter((b) => b.stage === fase)
                  .map((b) => (
                    <span
                      key={b.index}
                      className="lui-sleep-block"
                      title={`${naam[fase]} · ${klok(b.van)}–${klok(b.van + b.minutes)} · ${formatSleepDuration(b.minutes)}`}
                      style={{ left: `${b.links}%`, width: `max(3px, ${b.breed}%)`, animationDelay: `${Math.round(b.links * 8)}ms` }}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div className="lui-sleep-axis" aria-hidden="true">
          <span className="lui-sleep-rowlabel" />
          <div className="lui-sleep-ticks">
            {uren.map((u, i) =>
              i % stap === 0 ? (
                <span key={u.pos} className="lui-sleep-tick" style={{ left: `${u.pos}%` }}>
                  {u.label}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {summary && (
        <dl className="lui-sleep-summary">
          {perFase.map((p) => (
            <div key={p.fase} className="lui-sleep-stat" data-stage={p.fase}>
              <dt>{naam[p.fase]}</dt>
              <dd>
                {formatSleepDuration(p.minuten)}
                <span className="lui-sleep-pct">{Math.round((p.minuten / totaal) * 100)}%</span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {overview && (
        <div className="lui-sleep-line" aria-hidden="true">
          {blokken.map((b) => (
            <span key={b.index} data-stage={b.stage} style={{ flexGrow: b.minutes }} />
          ))}
        </div>
      )}
    </div>
  );
});
