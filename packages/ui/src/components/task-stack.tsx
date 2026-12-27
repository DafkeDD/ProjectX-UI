"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon, type IconName } from "../icons/icon";

export interface TaskStackStep {
  id: string;
  label: React.ReactNode;
  icon?: IconName;
  /** Duur in seconden, getoond als de stap klaar is. */
  duration?: number;
}

export interface TaskStackTexts {
  done: string;
  failed: string;
  seconds: (s: number) => string;
  expand: string;
  collapse: string;
}

const STANDAARD: TaskStackTexts = {
  done: "Klaar",
  failed: "Mislukt",
  seconds: (s) => `${Math.round(s)}s`,
  expand: "Alle stappen tonen",
  collapse: "Stappen inklappen",
};

export interface TaskStackProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  steps: TaskStackStep[];
  /** Index van de lopende stap; steps.length = alles klaar. */
  active: number;
  /** Laatste logregel van de lopende stap. */
  log?: React.ReactNode;
  /** Seconden bezig in de lopende stap. */
  elapsed?: number;
  /** De lopende stap is mislukt. */
  error?: boolean;
  /** Titel boven de klare stapel, bv. "Gedeployed". */
  doneLabel?: React.ReactNode;
  texts?: Partial<TaskStackTexts>;
}

/**
 * TaskStack — voortgang van een AI- of deploytaak als een stapel kaartjes. Klare stappen
 * schuiven achter elkaar weg, de lopende stap is groot met een bezig-balk en logregel; als
 * alles klaar is, klapt de stapel open tot een lijst met de duur per stap.
 */
export const TaskStack = React.forwardRef<HTMLDivElement, TaskStackProps>(function TaskStack(
  { steps, active, log, elapsed, error = false, doneLabel, texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const klaar = active >= steps.length;
  const [open, setOpen] = React.useState(false);
  const uitgeklapt = klaar || open;
  const zichtbaar = uitgeklapt ? steps : steps.slice(Math.max(0, active - 2), active + 1);
  const totaal = steps.reduce((s, st) => s + (st.duration ?? 0), 0);

  return (
    <div ref={ref} className={cn("lui-taskstack", className)} data-state={klaar ? "done" : error ? "error" : "running"} data-open={uitgeklapt ? "" : undefined} {...rest}>
      {klaar ? (
        <div className="lui-taskstack-head" role="status">
          <span className="lui-taskstack-ok"><Icon name="check" size={13} /></span>
          <strong>{doneLabel ?? t.done}</strong>
          {totaal ? <span className="lui-taskstack-time">{t.seconds(totaal)}</span> : null}
        </div>
      ) : null}
      <ol className="lui-taskstack-list">
        {zichtbaar.map((st) => {
          const i = steps.indexOf(st);
          const toestand = i < active ? "done" : i === active ? (error ? "error" : "active") : "pending";
          const diepte = uitgeklapt ? 0 : active - i;
          return (
            <li
              key={st.id}
              className="lui-taskstack-step"
              data-status={toestand}
              data-depth={diepte}
              aria-current={toestand === "active" ? "step" : undefined}
            >
              <div className="lui-taskstack-row">
                <span className="lui-taskstack-icon" aria-hidden="true">
                  <Icon name={toestand === "done" ? "check" : toestand === "error" ? "x" : st.icon ?? "loader"} size={13} />
                </span>
                <span className="lui-taskstack-label">{st.label}</span>
                <span className="lui-taskstack-time">
                  {toestand === "done" && st.duration !== undefined ? t.seconds(st.duration) : toestand === "active" && elapsed !== undefined ? t.seconds(elapsed) : toestand === "error" ? t.failed : ""}
                </span>
              </div>
              {toestand === "active" || toestand === "error" ? (
                <>
                  <span className="lui-taskstack-bar" aria-hidden="true" />
                  {log ? <code className="lui-taskstack-log">{log}</code> : null}
                </>
              ) : null}
            </li>
          );
        })}
      </ol>
      {!klaar && active > 0 ? (
        <button type="button" className="lui-taskstack-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? t.collapse : t.expand}
        </button>
      ) : null}
    </div>
  );
});
