"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div ref={ref} className={cn("[--lui-sleep-awake:var(--amber)] [--lui-sleep-rem:var(--green)] [--lui-sleep-light:var(--blue)] [--lui-sleep-deep:var(--violet)] grid gap-[14px] w-full text-text [&_[data-stage='awake']]:[--lui-sleep-c:var(--lui-sleep-awake)] [&_[data-stage='rem']]:[--lui-sleep-c:var(--lui-sleep-rem)] [&_[data-stage='light']]:[--lui-sleep-c:var(--lui-sleep-light)] [&_[data-stage='deep']]:[--lui-sleep-c:var(--lui-sleep-deep)]", className)} style={style} {...rest}>
      <div className="" role="img" aria-label={beschrijving}>
        <div className="grid grid-rows-[repeat(4,_1fr)]" style={{ height }}>
          {FASEN.map((fase) => (
            <div key={fase} className="ui-sleep-row flex items-center gap-[10px] min-h-0" data-stage={fase}>
              <span className="flex-none w-[48px] text-xs text-text-3">{naam[fase]}</span>
              <div className="relative flex-1 h-full border-t border-dashed border-t-border [.ui-sleep-row:last-child_&]:border-b [.ui-sleep-row:last-child_&]:border-dashed [.ui-sleep-row:last-child_&]:border-b-border">
                {blokken
                  .filter((b) => b.stage === fase)
                  .map((b) => (
                    <span
                      key={b.index}
                      className="absolute top-[22%] bottom-[22%] rounded-[4px] bg-[color:var(--lui-sleep-c)] [transform-origin:left_center] [animation:lui-sleep-grow_.5s_var(--ease-out)_both] [transition:filter_var(--dur-fast)_var(--ease)] hover:[filter:brightness(1.12)_saturate(1.1)] motion-reduce:[animation:none]"
                      title={`${naam[fase]} · ${klok(b.van)}–${klok(b.van + b.minutes)} · ${formatSleepDuration(b.minutes)}`}
                      style={{ left: `${b.links}%`, width: `max(3px, ${b.breed}%)`, animationDelay: `${Math.round(b.links * 8)}ms` }}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-[10px] mt-[6px]" aria-hidden="true">
          <span className="flex-none w-[48px] text-xs text-text-3" />
          <div className="relative flex-1 h-[14px]">
            {uren.map((u, i) =>
              i % stap === 0 ? (
                <span key={u.pos} className="absolute top-0 [transform:translateX(-50%)] text-[10.5px] text-text-3 tabular-nums" style={{ left: `${u.pos}%` }}>
                  {u.label}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {summary && (
        <dl className="grid grid-cols-[repeat(4,_minmax(0,_1fr))] gap-[8px] m-0 max-[480px]:grid-cols-[repeat(2,_minmax(0,_1fr))]">
          {perFase.map((p) => (
            <div key={p.fase} className="grid gap-[2px] py-[10px] px-[12px] rounded-lg bg-surface-2 border border-solid border-border [&_dt]:flex [&_dt]:items-center [&_dt]:gap-[6px] [&_dt]:text-xs [&_dt]:text-text-3 [&_dt::before]:content-[''] [&_dt::before]:w-[7px] [&_dt::before]:h-[7px] [&_dt::before]:rounded-full [&_dt::before]:bg-[color:var(--lui-sleep-c)] [&_dd]:m-0 [&_dd]:flex [&_dd]:items-baseline [&_dd]:gap-[6px] [&_dd]:text-md [&_dd]:font-[650] [&_dd]:tabular-nums" data-stage={p.fase}>
              <dt>{naam[p.fase]}</dt>
              <dd>
                {formatSleepDuration(p.minuten)}
                <span className="text-xs font-medium text-text-3">{Math.round((p.minuten / totaal) * 100)}%</span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {overview && (
        <div className="flex gap-[2px] h-[8px] rounded-full overflow-hidden [&>span]:[flex-basis:0] [&>span]:min-w-[2px] [&>span]:bg-[color:var(--lui-sleep-c)]" aria-hidden="true">
          {blokken.map((b) => (
            <span key={b.index} data-stage={b.stage} style={{ flexGrow: b.minutes }} />
          ))}
        </div>
      )}
    </div>
  );
});
