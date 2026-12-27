"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <div ref={ref} className={cn("ui-taskstack grid gap-[8px] w-full max-w-[460px]", className)} data-state={klaar ? "done" : error ? "error" : "running"} data-open={uitgeklapt ? "" : undefined} {...rest}>
      {klaar ? (
        <div className="ui-taskstack-head flex items-center gap-[8px] py-0 px-[4px] text-[14px]" role="status">
          <span className="grid place-items-center w-[20px] h-[20px] rounded-full bg-green text-[color:#fff]"><Icon name="check" size={13} /></span>
          <strong>{doneLabel ?? t.done}</strong>
          {totaal ? <span className="[.ui-taskstack-head_&]:ml-auto text-[12px] text-text-3 tabular-nums">{t.seconds(totaal)}</span> : null}
        </div>
      ) : null}
      <ol className="relative grid m-0 p-0 list-none [.ui-taskstack[data-open]_&]:gap-[6px]">
        {zichtbaar.map((st) => {
          const i = steps.indexOf(st);
          const toestand = i < active ? "done" : i === active ? (error ? "error" : "active") : "pending";
          const diepte = uitgeklapt ? 0 : active - i;
          return (
            <li
              key={st.id}
              className="ui-taskstack-step relative grid gap-[10px] py-[11px] px-[14px] rounded-lg border border-solid border-border bg-surface [transition:transform_var(--dur-slow)_var(--ease-out),_opacity_var(--dur-slow),_margin_var(--dur-slow)_var(--ease-out)] [.ui-taskstack:not([data-open])_&]:data-[depth=1]:m-[0_10px_-36px] [.ui-taskstack:not([data-open])_&]:data-[depth=1]:[transform:scale(.97)] [.ui-taskstack:not([data-open])_&]:data-[depth=1]:opacity-[.75] [.ui-taskstack:not([data-open])_&]:data-[depth=1]:z-[0] [.ui-taskstack:not([data-open])_&]:data-[depth=2]:m-[0_20px_-38px] [.ui-taskstack:not([data-open])_&]:data-[depth=2]:[transform:scale(.94)] [.ui-taskstack:not([data-open])_&]:data-[depth=2]:opacity-[.5] [.ui-taskstack:not([data-open])_&]:data-[depth=2]:z-[0] [.ui-taskstack:not([data-open])_&]:data-[depth=0]:z-[1] [.ui-taskstack:not([data-open])_&]:data-[depth=0]:shadow-md [.ui-taskstack[data-open]_&]:py-[8px] [.ui-taskstack[data-open]_&]:px-[12px] motion-reduce:[transition:none]"
              data-status={toestand}
              data-depth={diepte}
              aria-current={toestand === "active" ? "step" : undefined}
            >
              <div className="flex items-center gap-[10px] min-w-0">
                <span className="grid place-items-center w-[22px] h-[22px] flex-none rounded-sm bg-surface-2 text-text-2 [.ui-taskstack-step[data-status='active']_&]:bg-accent-tint [.ui-taskstack-step[data-status='active']_&]:text-accent [.ui-taskstack-step[data-status='active']_&]:[&_svg]:[animation:lui-taskstack-draai_1.2s_linear_infinite] [.ui-taskstack-step[data-status='done']_&]:bg-[color:color-mix(in_oklab,_var(--green)_14%,_var(--surface))] [.ui-taskstack-step[data-status='done']_&]:text-green [.ui-taskstack-step[data-status='error']_&]:bg-[color:color-mix(in_oklab,_var(--red)_14%,_var(--surface))] [.ui-taskstack-step[data-status='error']_&]:text-red motion-reduce:[.ui-taskstack-step[data-status='active']_&]:[&_svg]:[animation:none]" aria-hidden="true">
                  <Icon name={toestand === "done" ? "check" : toestand === "error" ? "x" : st.icon ?? "loader"} size={13} />
                </span>
                <span className="flex-1 min-w-0 text-[13.5px] font-semibold whitespace-nowrap overflow-hidden text-ellipsis [.ui-taskstack-step[data-status='pending']_&]:text-text-3 [.ui-taskstack-step[data-status='pending']_&]:font-medium">{st.label}</span>
                <span className="[.ui-taskstack-head_&]:ml-auto text-[12px] text-text-3 tabular-nums">
                  {toestand === "done" && st.duration !== undefined ? t.seconds(st.duration) : toestand === "active" && elapsed !== undefined ? t.seconds(elapsed) : toestand === "error" ? t.failed : ""}
                </span>
              </div>
              {toestand === "active" || toestand === "error" ? (
                <>
                  <span className="block h-[22px] rounded-sm bg-accent-tint [background-image:repeating-linear-gradient(90deg,_var(--accent)_0_3px,_transparent_3px_9px)] [background-size:54px_100%] [mask-image:linear-gradient(90deg,_transparent,_#000_15%,_#000_85%,_transparent)] [animation:lui-taskstack-stroom_1.2s_linear_infinite] [.ui-taskstack-step[data-status='error']_&]:bg-[color:color-mix(in_oklab,_var(--red)_12%,_var(--surface))] [.ui-taskstack-step[data-status='error']_&]:[background-image:none] [.ui-taskstack-step[data-status='error']_&]:[animation:none] motion-reduce:[animation:none]" aria-hidden="true" />
                  {log ? <code className="block overflow-hidden [font-family:ui-monospace,_SFMono-Regular,_Menlo,_monospace] text-[11.5px] text-text-3 whitespace-nowrap text-ellipsis">{log}</code> : null}
                </>
              ) : null}
            </li>
          );
        })}
      </ol>
      {!klaar && active > 0 ? (
        <button type="button" className="[justify-self:start] border-0 py-0 px-[4px] bg-none text-text-3 text-[12px] cursor-pointer hover:text-text focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-[4px]" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? t.collapse : t.expand}
        </button>
      ) : null}
    </div>
  );
});
