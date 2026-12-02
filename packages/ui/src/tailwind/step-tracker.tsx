"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export type StepTrackerStatus = "done" | "active" | "pending" | "error";
export type StepTrackerTone = "neutral" | "accent" | "green" | "amber" | "red";

export interface StepTrackerStep {
  id?: string;
  title: React.ReactNode;
  /** Regel onder de titel zodra de stap klaar is, bv. "Magazijn Gent". */
  detail?: React.ReactNode;
  /** Tijdstip rechts, meestal pas ingevuld als de stap klaar is. */
  time?: React.ReactNode;
  /** Klein icoon rechts; wordt ook in de actieve stip getoond. */
  icon?: React.ReactNode;
  /** Forceer een status; anders volgt die uit `current`. */
  status?: StepTrackerStatus;
}

export interface StepTrackerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  steps: StepTrackerStep[];
  /**
   * Index van de stap die nu loopt. Alles ervoor is klaar, alles erna wacht.
   * -1 = nog niets gestart, `steps.length` = alles klaar.
   */
  current?: number;
  /** Probleem op de huidige stap: de stip wordt rood en er kan een actie bij. */
  error?: { message: React.ReactNode; action?: { label: React.ReactNode; onClick: () => void } } | null;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Icoon in het tegeltje links van de titel. */
  icon?: React.ReactNode;
  /** Statuslabel rechtsboven, bv. { label: "Onderweg", tone: "accent" }. */
  status?: { label: React.ReactNode; tone?: StepTrackerTone };
  /** Kleine tekst naast de status, bv. "Verwacht 2 okt". */
  meta?: React.ReactNode;
  /** Links onderaan, bv. een opmerking. */
  footer?: React.ReactNode;
  /** Rechts onderaan, meestal een knop. */
  action?: React.ReactNode;
  labels?: { pending?: React.ReactNode; active?: React.ReactNode };
}

/**
 * StepTracker — live stappentijdlijn voor een bestelling, uitrol of onboarding.
 * Een markering glijdt mee naar de stap die loopt, de lijn vult zich achter
 * elke afgewerkte stap en een probleem krijgt een eigen actie.
 */
export const StepTracker = React.forwardRef<HTMLDivElement, StepTrackerProps>(function StepTracker(
  {
    steps,
    current = 0,
    error,
    title,
    subtitle,
    icon,
    status,
    meta,
    footer,
    action,
    labels,
    className,
    ...rest
  },
  ref
) {
  const lijst = React.useRef<HTMLOListElement>(null);
  const [markering, setMarkering] = React.useState<{ y: number; h: number; klaar: boolean } | null>(null);

  const statusVan = (index: number): StepTrackerStatus => {
    const eigen = steps[index]?.status;
    if (eigen) return eigen;
    if (index < current) return "done";
    if (index === current) return error ? "error" : "active";
    return "pending";
  };

  // De markering meet de lopende stap en glijdt ernaartoe.
  React.useEffect(() => {
    const ol = lijst.current;
    if (!ol) return;
    const meet = () => {
      const rij = ol.querySelector<HTMLElement>('[data-status="active"], [data-status="error"]');
      if (!rij) {
        setMarkering(null);
        return;
      }
      setMarkering((vorig) => ({ y: rij.offsetTop, h: rij.offsetHeight, klaar: vorig !== null }));
    };
    meet();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(meet) : null;
    observer?.observe(ol);
    return () => observer?.disconnect();
  }, [current, error, steps.length]);

  const heeftKop = title || subtitle || icon || status || meta;

  return (
    <div ref={ref} className={cn("[--lui-st-accent:var(--accent)] [--lui-st-marker:20px] [container-type:inline-size] grid gap-[14px] p-[18px] bg-surface border border-solid border-border rounded-lg shadow-sm", className)} {...rest}>
      {heeftKop && (
        <div className="flex items-start gap-[12px] flex-wrap">
          {icon !== undefined && <span className="grid place-items-center flex-none w-[36px] h-[36px] rounded-[10px] bg-[color:var(--lui-st-accent)] text-accent-fg shadow-[0_6px_14px_-6px_color-mix(in_oklab,_var(--lui-st-accent)_70%,_transparent)] [&_svg]:w-[18px] [&_svg]:h-[18px]">{icon}</span>}
          <div className="flex-1 min-w-0 grid gap-[1px]">
            {title && <div className="text-md font-bold tracking-[-0.015em] text-text">{title}</div>}
            {subtitle && <div className="text-[12.5px] text-text-3">{subtitle}</div>}
          </div>
          {(status || meta) && (
            <div className="flex items-center gap-[10px] ms-auto [@container(max-width:_400px)]:[flex-basis:100%] [@container(max-width:_400px)]:ms-[48px] [@container(max-width:_400px)]:justify-between">
              {status && (
                <span
                  key={String(status.tone)}
                  className="ui-steptrack-badge [--lui-st-tone:var(--text-3)] inline-flex items-center gap-[6px] h-[22px] py-0 px-[9px] rounded-full text-[11.5px] font-[650] text-[color:color-mix(in_oklab,_var(--lui-st-tone)_80%,_var(--text))] bg-[color:color-mix(in_oklab,_var(--lui-st-tone)_13%,_transparent)] [animation:lui-pop-in_.35s_var(--ease-pop)_both] data-[tone=accent]:[--lui-st-tone:var(--accent)] data-[tone=green]:[--lui-st-tone:var(--green)] data-[tone=amber]:[--lui-st-tone:var(--amber)] data-[tone=red]:[--lui-st-tone:var(--red)]"
                  data-tone={status.tone ?? "neutral"}
                  role="status"
                >
                  <span className="w-[6px] h-[6px] rounded-full bg-[color:var(--lui-st-tone)] relative [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:content-[''] [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:absolute [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:inset-0 [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:rounded-[inherit] [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:bg-[color:inherit] [.ui-steptrack-badge:is([data-tone='accent'],_[data-tone='red'])_&]:after:[animation:lui-badge-ping_1.5s_var(--ease-out)_infinite]" aria-hidden="true" />
                  {status.label}
                </span>
              )}
              {meta && <span className="font-mono text-[11px] text-text-3 whitespace-nowrap">{meta}</span>}
            </div>
          )}
        </div>
      )}

      <ol className="relative list-none m-0 p-0 grid" ref={lijst}>
        {markering && (
          <span
            className="absolute left-[-8px] right-[-8px] top-0 z-[0] rounded-sm bg-[color:color-mix(in_oklab,_var(--lui-st-accent)_7%,_transparent)] [transition:transform_.45s_var(--ease-pop),_height_.3s_var(--ease-out),_background_var(--dur)] pointer-events-none [&:not([data-ready])]:[transition:none] [&:not([data-ready])]:[animation:lui-overlay-in_.3s_var(--ease)_both] data-[error]:bg-[color:color-mix(in_oklab,_var(--red)_7%,_transparent)]"
            aria-hidden="true"
            data-error={error ? "" : undefined}
            data-ready={markering.klaar ? "" : undefined}
            style={{ transform: `translateY(${markering.y}px)`, height: markering.h }}
          />
        )}
        {steps.map((stap, index) => {
          const s = statusVan(index);
          const volgende = current === -1 && index === 0;
          const onder =
            s === "done"
              ? stap.detail
              : s === "active"
                ? labels?.active ?? "Bezig…"
                : s === "error"
                  ? error?.message
                  : labels?.pending ?? "In afwachting";
          return (
            <li
              key={stap.id ?? index}
              className="ui-steptrack-step relative z-[1] grid grid-cols-[var(--lui-st-marker)_1fr] gap-[12px] py-[7px] px-0 [&:not(:last-child)]:before:content-[''] [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:left-[calc(var(--lui-st-marker)_/_2_-_1px)] [&:not(:last-child)]:before:w-[2px] [&:not(:last-child)]:before:top-[calc(7px_+_var(--lui-st-marker)_+_3px)] [&:not(:last-child)]:before:bottom-[-4px] [&:not(:last-child)]:before:rounded-[2px] [&:not(:last-child)]:after:content-[''] [&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:left-[calc(var(--lui-st-marker)_/_2_-_1px)] [&:not(:last-child)]:after:w-[2px] [&:not(:last-child)]:after:top-[calc(7px_+_var(--lui-st-marker)_+_3px)] [&:not(:last-child)]:after:bottom-[-4px] [&:not(:last-child)]:after:rounded-[2px] [&:not(:last-child)]:before:bg-border [&:not(:last-child)]:after:bg-[color:var(--lui-st-accent)] [&:not(:last-child)]:after:[transform-origin:top] [&:not(:last-child)]:after:[transform:scaleY(0)] [&:not(:last-child)]:after:[transition:transform_.5s_var(--ease-out)_.12s] [&[data-status='done']:not(:last-child)]:after:[transform:scaleY(1)]"
              data-status={s}
              data-next={volgende ? "" : undefined}
              aria-current={s === "active" || s === "error" ? "step" : undefined}
            >
              <span className="relative grid place-items-center w-[var(--lui-st-marker)] h-[var(--lui-st-marker)] mt-[1px] rounded-full text-[color:#fff] [transition:background_var(--dur),_border-color_var(--dur),_transform_.3s_var(--ease-pop)] [.ui-steptrack-step[data-status='pending']_&]:[transform:scale(.5)] [.ui-steptrack-step[data-status='pending']_&]:border-[2.5px] [.ui-steptrack-step[data-status='pending']_&]:border-solid [.ui-steptrack-step[data-status='pending']_&]:border-border-strong [.ui-steptrack-step[data-status='pending']_&]:bg-surface [.ui-steptrack-step[data-next]_&]:[transform:scale(.8)] [.ui-steptrack-step[data-next]_&]:border-0 [.ui-steptrack-step[data-next]_&]:bg-[color:color-mix(in_oklab,_var(--lui-st-accent)_30%,_transparent)] [.ui-steptrack-step[data-status='done']_&]:bg-[color:var(--lui-st-accent)] [.ui-steptrack-step[data-status='done']_&]:[&_svg]:[animation:lui-st-check_.4s_var(--ease-pop)_both] [.ui-steptrack-step[data-status='active']_&]:bg-[color:var(--lui-st-accent)] [.ui-steptrack-step[data-status='active']_&]:[animation:lui-st-ring_1.6s_var(--ease-out)_infinite] [.ui-steptrack-step[data-status='error']_&]:border-[2px] [.ui-steptrack-step[data-status='error']_&]:border-solid [.ui-steptrack-step[data-status='error']_&]:border-red [.ui-steptrack-step[data-status='error']_&]:bg-surface [.ui-steptrack-step[data-status='error']_&]:text-red [.ui-steptrack-step[data-status='error']_&]:[animation:lui-st-shake_.45s_var(--ease)_both]" aria-hidden="true">
                {s === "done" ? (
                  <Icon key="klaar" name="check" size={11} strokeWidth={3.2} />
                ) : s === "error" ? (
                  <span key="fout" className="text-[11px] font-[800] leading-[1]">!</span>
                ) : s === "active" ? (
                  <span key="actief" className="grid place-items-center [animation:lui-pop-in_.35s_var(--ease-pop)_both] [&_svg]:w-[11px] [&_svg]:h-[11px]">
                    {stap.icon ?? <span className="w-[6px] h-[6px] rounded-full bg-current" />}
                  </span>
                ) : null}
              </span>
              <div className="grid gap-[2px] min-w-0">
                <div className="flex items-baseline justify-between gap-[12px] min-w-0">
                  <span className="text-[13.5px] font-semibold text-text [transition:color_var(--dur)] [.ui-steptrack-step[data-status='pending']_&]:text-text-3 [.ui-steptrack-step[data-status='pending']_&]:font-medium">{stap.title}</span>
                  {stap.icon && <span className="inline-flex text-text-3 flex-none [&_svg]:w-[13px] [&_svg]:h-[13px] [.ui-steptrack-step:is([data-status='active'],_[data-status='done'])_&]:text-[color:var(--lui-st-accent)] [.ui-steptrack-step[data-status='error']_&]:text-red" aria-hidden="true">{stap.icon}</span>}
                </div>
                <div className="flex items-baseline justify-between gap-[12px] min-w-0">
                  <span key={s} className="text-[12.5px] text-text-3 min-w-0 [animation:lui-st-sub_.35s_var(--ease-out)_both] [.ui-steptrack-step[data-status='pending']_&]:text-[color:color-mix(in_oklab,_var(--text-3)_70%,_transparent)] [.ui-steptrack-step[data-status='active']_&]:bg-[linear-gradient(90deg,_var(--text-3)_0%,_var(--text-3)_35%,_var(--text)_50%,_var(--text-3)_65%,_var(--text-3)_100%)] [.ui-steptrack-step[data-status='active']_&]:[background-size:250%_100%] [.ui-steptrack-step[data-status='active']_&]:[-webkit-background-clip:text] [.ui-steptrack-step[data-status='active']_&]:[background-clip:text] [.ui-steptrack-step[data-status='active']_&]:text-transparent [.ui-steptrack-step[data-status='active']_&]:[animation:lui-st-sub_.35s_var(--ease-out)_both,_lui-st-shine_1.8s_linear_infinite] [.ui-steptrack-step[data-status='error']_&]:text-red [.ui-steptrack-step[data-status='error']_&]:font-[550]">
                    {onder}
                  </span>
                  {s === "error" && error?.action ? (
                    <button type="button" className="flex-none p-0 border-0 bg-none cursor-pointer text-[12px] font-bold text-text [text-decoration:underline] [text-decoration-color:color-mix(in_oklab,_var(--text)_30%,_transparent)] [text-underline-offset:3px] [animation:lui-st-sub_.35s_var(--ease-out)_.1s_both] hover:[text-decoration-color:currentColor] focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-[3px]" onClick={error.action.onClick}>
                      {error.action.label}
                    </button>
                  ) : (
                    s === "done" && stap.time && <span className="flex-none font-mono text-[11px] text-text-3 [animation:lui-st-sub_.4s_var(--ease-out)_.1s_both]">{stap.time}</span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {(footer || action) && (
        <div className="flex items-center justify-between gap-[12px] flex-wrap pt-[12px] border-t border-solid border-t-border [&>:last-child]:ms-auto">
          <div className="text-[12px] text-text-3 inline-flex items-center gap-[6px] empty:hidden">{footer}</div>
          {action}
        </div>
      )}
    </div>
  );
});
