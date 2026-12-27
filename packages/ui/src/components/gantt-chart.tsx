"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface GanttTask {
  id: string;
  label: string;
  /** Startdag, geteld vanaf startDate (0 = eerste dag). */
  start: number;
  /** Aantal dagen. */
  length: number;
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet";
  /** Moet na deze taak komen: schuift mee als die opschuift. */
  after?: string;
  /** Voortgang 0…1. */
  progress?: number;
  /** Groep of project, links getoond. */
  group?: string;
}

export interface GanttChartTexts {
  move: string;
  moved: (label: string, from: string, to: string) => string;
}

const STANDAARD: GanttChartTexts = {
  move: "Pijltjes verschuiven een dag, Shift + pijltjes maakt hem langer of korter.",
  moved: (l, v, t) => `${l}: ${v} t/m ${t}`,
};

export interface GanttChartProps extends React.HTMLAttributes<HTMLDivElement> {
  tasks?: GanttTask[];
  defaultTasks?: GanttTask[];
  onTasksChange?: (tasks: GanttTask[]) => void;
  startDate: Date;
  days: number;
  /** Dag-index van vandaag; laat weg om geen lijn te tonen. */
  today?: number;
  readOnly?: boolean;
  locale?: string;
  /** Breedte van één dag in pixels. */
  dayWidth?: number;
  texts?: Partial<GanttChartTexts>;
}

/** Schuift taken die "after" een verschoven taak staan op, zodat niets overlapt. */
export function cascadeGantt(tasks: GanttTask[]): GanttTask[] {
  const lijst = tasks.map((t) => ({ ...t }));
  const opId = new Map(lijst.map((t) => [t.id, t]));
  for (let ronde = 0; ronde < lijst.length; ronde++) {
    let veranderd = false;
    for (const t of lijst) {
      const voor = t.after ? opId.get(t.after) : undefined;
      if (voor && t.start < voor.start + voor.length) {
        t.start = voor.start + voor.length;
        veranderd = true;
      }
    }
    if (!veranderd) break;
  }
  return lijst;
}

/**
 * GanttChart — planning als balken op een tijdlijn. Sleep een balk om hem te verschuiven
 * (of gebruik de pijltjes); taken die erna moeten komen, schuiven automatisch mee.
 */
export const GanttChart = React.forwardRef<HTMLDivElement, GanttChartProps>(function GanttChart(
  { tasks, defaultTasks = [], onTasksChange, startDate, days, today, readOnly = false, locale = "nl-BE", dayWidth = 36, texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const [eigen, setEigen] = React.useState(defaultTasks);
  const lijst = tasks ?? eigen;
  const [melding, setMelding] = React.useState("");
  const sleep = React.useRef<{ id: string; x: number; start: number; dx: number } | null>(null);
  const [sleepDag, setSleepDag] = React.useState<{ id: string; start: number } | null>(null);
  const uitlegId = React.useId();

  const datum = (i: number) => new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
  const kort = (i: number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(datum(i));

  const zet = (id: string, wijzig: (t: GanttTask) => Partial<GanttTask>) => {
    const nieuw = cascadeGantt(lijst.map((x) => (x.id === id ? { ...x, ...wijzig(x) } : x)));
    if (tasks === undefined) setEigen(nieuw);
    onTasksChange?.(nieuw);
    const t1 = nieuw.find((x) => x.id === id)!;
    setMelding(t.moved(t1.label, kort(t1.start), kort(t1.start + t1.length - 1)));
  };

  const koppen = Array.from({ length: days }, (_, i) => datum(i));
  const weekdag = new Intl.DateTimeFormat(locale, { weekday: "narrow" });

  return (
    <div ref={ref} className={cn("lui-gantt", className)} style={{ "--lui-gantt-d": `${dayWidth}px`, "--n": days } as React.CSSProperties} {...rest}>
      <p id={uitlegId} className="lui-gantt-sr">{t.move}</p>
      <div className="lui-gantt-scroll">
        <div className="lui-gantt-head" aria-hidden="true">
          <span className="lui-gantt-labelcol" />
          <div className="lui-gantt-days">
            {koppen.map((d, i) => (
              <span key={i} className="lui-gantt-day" data-weekend={d.getDay() % 6 === 0 ? "" : undefined} data-today={today === i ? "" : undefined}>
                <small>{weekdag.format(d)}</small>{d.getDate()}
              </span>
            ))}
          </div>
        </div>
        <ul className="lui-gantt-rows" aria-label="Planning">
          {lijst.map((taak) => {
            const start = sleepDag?.id === taak.id ? sleepDag.start : taak.start;
            return (
              <li key={taak.id} className="lui-gantt-row">
                <span className="lui-gantt-labelcol">
                  <strong>{taak.label}</strong>
                  {taak.group ? <small>{taak.group}</small> : null}
                </span>
                <div className="lui-gantt-lane">
                  {koppen.map((d, i) => (d.getDay() % 6 === 0 ? <i key={i} className="lui-gantt-we" style={{ left: `calc(${i} * var(--lui-gantt-d))` }} /> : null))}
                  {today !== undefined ? <i className="lui-gantt-now" style={{ left: `calc(${today + 0.5} * var(--lui-gantt-d))` }} /> : null}
                  <button
                    type="button"
                    className="lui-gantt-bar"
                    data-tone={taak.tone ?? "accent"}
                    data-dragging={sleepDag?.id === taak.id ? "" : undefined}
                    disabled={readOnly}
                    aria-label={`${taak.label}, ${kort(taak.start)} t/m ${kort(taak.start + taak.length - 1)}`}
                    aria-describedby={readOnly ? undefined : uitlegId}
                    style={{ left: `calc(${start} * var(--lui-gantt-d) + 2px)`, width: `calc(${taak.length} * var(--lui-gantt-d) - 4px)`, "--p": taak.progress ?? 0 } as React.CSSProperties}
                    onPointerDown={(e) => {
                      if (readOnly || e.button !== 0) return;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      sleep.current = { id: taak.id, x: e.clientX, start: taak.start, dx: 0 };
                    }}
                    onPointerMove={(e) => {
                      const s = sleep.current;
                      if (!s || s.id !== taak.id) return;
                      const stap = Math.round((e.clientX - s.x) / dayWidth);
                      const ns = Math.max(0, Math.min(days - taak.length, s.start + stap));
                      if (ns !== (sleepDag?.start ?? s.start)) setSleepDag({ id: taak.id, start: ns });
                    }}
                    onPointerUp={() => {
                      const s = sleep.current;
                      sleep.current = null;
                      if (s && sleepDag && sleepDag.id === s.id && sleepDag.start !== s.start) zet(s.id, () => ({ start: sleepDag.start }));
                      setSleepDag(null);
                    }}
                    onPointerCancel={() => { sleep.current = null; setSleepDag(null); }}
                    onKeyDown={(e) => {
                      if (readOnly) return;
                      const r = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                      if (!r) return;
                      e.preventDefault();
                      if (e.shiftKey) zet(taak.id, (x) => ({ length: Math.max(1, Math.min(days - x.start, x.length + r)) }));
                      else zet(taak.id, (x) => ({ start: Math.max(0, Math.min(days - x.length, x.start + r)) }));
                    }}
                  >
                    <span className="lui-gantt-progress" aria-hidden="true" />
                    <span className="lui-gantt-text">{taak.label}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="lui-gantt-sr" aria-live="polite">{melding}</p>
    </div>
  );
});
