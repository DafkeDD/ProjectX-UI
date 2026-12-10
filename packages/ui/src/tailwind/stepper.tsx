"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_STEPPER: Record<string, string> = {
  "horizontal": "ui-stepper-horizontal items-center gap-0",
  "vertical": "ui-stepper-vertical flex-col gap-0",
  "segments": "grid gap-[9px] w-full",
  "seg-head": "flex justify-between items-baseline gap-[12px] text-[12.5px]",
  "seg-count": "font-[650] text-text",
  "seg-current": "text-text-3",
  "seg-bars": "flex gap-[6px] m-0 p-0 list-none",
  "seg": "flex-1 h-[6px] rounded-full [background:linear-gradient(var(--accent),_var(--accent))_no-repeat_left_/_0%_100%,_var(--surface-3)] [transition:background-size_var(--dur-slow)_var(--ease-out)] data-[state=done]:[background-size:100%_100%] data-[state=active]:[background-size:100%_100%]",
  "icons": "flex items-start w-full",
  "icon-item": "flex flex-none",
  "icon": "ui-stepper-icon grid [justify-items:center] gap-[6px] p-0 border-0 bg-transparent text-text-3 cursor-default [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-md",
  "icon-tile": "relative grid place-items-center w-[38px] h-[38px] rounded-md border-[1.5px] border-solid border-border-strong bg-surface text-text-3 text-[13px] font-[650] [transition:background_var(--dur-slow),_border-color_var(--dur-slow),_color_var(--dur-slow),_transform_var(--dur)_var(--ease-pop)] [&_svg]:w-[18px] [&_svg]:h-[18px] [.ui-stepper-icon[data-state='active']_&]:bg-accent [.ui-stepper-icon[data-state='active']_&]:border-accent [.ui-stepper-icon[data-state='active']_&]:text-accent-fg [.ui-stepper-icon[data-state='active']_&]:[transform:scale(1.08)] [.ui-stepper-icon[data-state='done']_&]:bg-[color:var(--accent-soft)] [.ui-stepper-icon[data-state='done']_&]:border-[color:var(--accent-soft)] [.ui-stepper-icon[data-state='done']_&]:text-[color:var(--accent-text)]",
  "icon-check": "absolute top-[-5px] right-[-5px] grid place-items-center w-[15px] h-[15px] rounded-full bg-green text-[color:#fff] shadow-[0_0_0_2px_var(--surface)] [animation:lui-stepper-plop_var(--dur)_var(--ease-pop)] [&_svg]:w-[9px] [&_svg]:h-[9px] motion-reduce:[animation:none]",
  "icon-label": "text-[11.5px] font-semibold whitespace-nowrap [.ui-stepper-icon[data-state='active']_&]:text-text [.ui-stepper-icon[data-state='done']_&]:text-text-2",
  "icon-line": "flex-1 min-w-[12px] h-0 m-[19px_6px_0] border-t-[2px] border-dotted border-t-border-strong [transition:border-color_var(--dur-slow)] data-[state=done]:border-t-accent",
  "tracking": "grid gap-[10px] w-full pt-[26px]",
  "track": "relative h-[4px] my-0 mx-[6px] rounded-full bg-surface-3",
  "track-fill": "absolute inset-[0_auto_0_0] w-[var(--lui-stepper-p)] rounded-[inherit] bg-accent [transition:width_var(--dur-slow)_var(--ease-out)]",
  "van": "absolute bottom-[7px] left-[var(--lui-stepper-p)] grid place-items-center w-[30px] h-[22px] ml-[-15px] rounded-sm bg-accent text-accent-fg [transition:left_var(--dur-slow)_var(--ease-out)]",
  "track-steps": "flex justify-between m-[-8px_0_0] p-[0_0_22px] list-none",
  "track-step": "ui-stepper-track-step relative w-[12px] h-[12px]",
  "track-dot": "block w-[12px] h-[12px] rounded-full bg-surface border-[2px] border-solid border-border-strong [transition:background_var(--dur-slow),_border-color_var(--dur-slow)] [.ui-stepper-track-step[data-state='done']_&]:bg-accent [.ui-stepper-track-step[data-state='done']_&]:border-accent [.ui-stepper-track-step[data-state='active']_&]:bg-accent [.ui-stepper-track-step[data-state='active']_&]:border-accent",
  "track-label": "absolute top-[19px] left-[50%] [transform:translateX(-50%)] text-[11px] text-text-3 whitespace-nowrap [.ui-stepper-track-step:first-child_&]:left-0 [.ui-stepper-track-step:first-child_&]:[transform:none] [.ui-stepper-track-step:last-child_&]:left-auto [.ui-stepper-track-step:last-child_&]:right-0 [.ui-stepper-track-step:last-child_&]:[transform:none] [.ui-stepper-track-step[data-state='active']_&]:text-text [.ui-stepper-track-step[data-state='active']_&]:font-[650]",
  "crumbs": "flex w-full",
  "crumb-item": "ui-stepper-crumb-item flex [flex:1_1_auto] min-w-0 ml-[-6px] first:ml-0",
  "crumb": "flex items-center justify-center gap-[6px] w-full min-w-0 h-[32px] p-[0_12px_0_17px] border-0 text-[12px] font-semibold whitespace-nowrap cursor-default [clip-path:polygon(0_0,_calc(100%_-_10px)_0,_100%_50%,_calc(100%_-_10px)_100%,_0_100%,_10px_50%)] [background:linear-gradient(var(--accent),_var(--accent))_no-repeat_left_/_0%_100%,_var(--surface-3)] text-text-3 [transition:background-size_var(--dur-slow)_var(--ease-out),_color_var(--dur-slow)] [.ui-stepper-crumb-item:first-child_&]:[clip-path:polygon(0_0,_calc(100%_-_10px)_0,_100%_50%,_calc(100%_-_10px)_100%,_0_100%)] [.ui-stepper-crumb-item:first-child_&]:rounded-[var(--r-sm)_0_0_var(--r-sm)] [.ui-stepper-crumb-item:first-child_&]:pl-[12px] [&>span]:overflow-hidden [&>span]:text-ellipsis [&_svg]:flex-none [&_svg]:w-[13px] [&_svg]:h-[13px] [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:[text-decoration:underline] data-[state=done]:[background-size:100%_100%] data-[state=done]:text-accent-fg data-[state=active]:[background-size:100%_100%] data-[state=active]:text-accent-fg data-[state=done]:opacity-[.82]",
  "ring": "ui-stepper-ring flex items-center gap-[14px]",
  "ring-dial": "relative grid place-items-center flex-none w-[72px] h-[72px] [&_svg]:absolute [&_svg]:inset-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:[transform:rotate(-90deg)]",
  "ring-track": "[fill:none] [stroke-width:5] [stroke-linecap:round] stroke-surface-3",
  "ring-arc": "[fill:none] [stroke-width:5] [stroke-linecap:round] stroke-accent [transition:stroke-dasharray_var(--dur-slow)_var(--ease-out),_stroke_var(--dur-slow)] [.ui-stepper-ring[data-done]_&]:stroke-green",
  "ring-num": "text-[22px] font-bold text-text [animation:lui-stepper-rol_var(--dur-slow)_var(--ease-out)] [.ui-stepper-ring[data-done]_&]:text-green motion-reduce:[animation:none]",
  "ring-text": "grid gap-[2px] min-w-0",
  "ring-count": "text-[11px] font-semibold text-text-3 uppercase tracking-[.04em]",
  "ring-label": "text-[16px] font-[650] text-text [.ui-stepper-ring[data-done]_&]:text-green",
  "ring-next": "text-[12px] text-text-3",
};

const KLASSEN_STEP_2: Record<string, string> = {
  "main": "flex items-center gap-[11px] border-0 bg-transparent p-0 text-left cursor-default min-w-0 [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-sm",
  "marker": "grid place-items-center flex-none w-[30px] h-[30px] rounded-full text-[13px] font-[650] border-[1.5px] border-solid border-border-strong bg-surface text-text-3 [transition:background_var(--dur-slow),_border-color_var(--dur-slow),_color_var(--dur-slow),_box-shadow_var(--dur-slow)] [.ui-step-active_&]:bg-accent [.ui-step-active_&]:border-accent [.ui-step-active_&]:text-accent-fg [.ui-step-active_&]:shadow-ring [.ui-step-done_&]:bg-accent-tint-2 [.ui-step-done_&]:border-accent-border [.ui-step-done_&]:text-accent-active",
  "text": "flex flex-col min-w-0 max-[720px]:[.ui-stepper-horizontal_&]:hidden",
  "label": "text-[13px] font-semibold text-text-3 whitespace-nowrap [.ui-step-active_&]:text-text [.ui-step-done_&]:text-text-2",
  "description": "text-[11.5px] text-text-3",
  "line": "bg-border-strong rounded-[2px] [transition:background_var(--dur-slow)] [.ui-stepper-horizontal_&]:flex-1 [.ui-stepper-horizontal_&]:h-[1.5px] [.ui-stepper-horizontal_&]:my-0 [.ui-stepper-horizontal_&]:mx-[12px] [.ui-stepper-vertical_&]:w-[1.5px] [.ui-stepper-vertical_&]:h-[26px] [.ui-stepper-vertical_&]:m-[6px_0_6px_14px] [.ui-step-done_&]:bg-accent-border max-[720px]:[.ui-stepper-horizontal_&]:my-0 max-[720px]:[.ui-stepper-horizontal_&]:mx-[6px]",
  "active": "ui-step-active",
  "done": "ui-step-done",
};

export interface StepperStep {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Icoon voor de varianten "icons" en "breadcrumb". */
  icon?: React.ReactNode;
}

/**
 * numbered — genummerde bolletjes met een lijn ertussen (standaard).
 * segments — een balk in stukken met "Stap 2 van 4".
 * icons — iconen in een rij met een stippellijn; een afgewerkte stap krijgt een vinkje.
 * tracking — een bestellijn waarover een busje rijdt.
 * breadcrumb — pijlvormige kruimels die zich vullen.
 * ring — een ring in stukken met het stapnummer in het midden.
 */
export type StepperVariant = "numbered" | "segments" | "icons" | "tracking" | "breadcrumb" | "ring";

export interface StepperTexts {
  /** Naam van de voortgang voor schermlezers. */
  label: string;
  /** {current} en {total} worden ingevuld. */
  step: string;
  /** {label} wordt de volgende stap. */
  next: string;
  done: React.ReactNode;
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: StepperStep[];
  /** Index van de actieve stap (0-based). Gelijk aan het aantal stappen = alles klaar. */
  current: number;
  orientation?: "horizontal" | "vertical";
  variant?: StepperVariant;
  /** Klikbare stappen (bv. om terug te gaan). */
  onStepClick?: (index: number) => void;
  texts?: Partial<StepperTexts>;
}

const TEKST: StepperTexts = { label: "Voortgang", step: "Stap {current} van {total}", next: "Volgende: {label}", done: "Klaar" };

const vul = (s: string, waarden: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(waarden[k] ?? ""));
const tekstVan = (n: React.ReactNode) => (typeof n === "string" || typeof n === "number" ? String(n) : "");

/** Stepper — voortgang door een meerstapsflow, in zes stijlen. */
export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  { steps, current, orientation = "horizontal", variant = "numbered", onStepClick, texts, className, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const n = steps.length;
  const klaar = current >= n;
  const staat = (index: number) => (index < current ? "done" : index === current ? "active" : "todo");
  const klikbaar = (index: number) => Boolean(onStepClick) && index <= current && index < n;
  const stapTekst = vul(t.step, { current: Math.min(current + 1, n), total: n });
  const huidig = klaar ? t.done : steps[current]?.label;

  if (variant === "segments") {
    return (
      <div ref={ref} className={cn("grid gap-[9px] w-full", className)} data-variant={variant} role="group" aria-label={t.label} {...rest}>
        <div className="flex justify-between items-baseline gap-[12px] text-[12.5px]">
          <span className="font-[650] text-text">{stapTekst}</span>
          <span className="text-text-3">{huidig}</span>
        </div>
        <ol className="flex gap-[6px] m-0 p-0 list-none">
          {steps.map((step, index) => (
            <li
              key={index}
              className="flex-1 h-[6px] rounded-full [background:linear-gradient(var(--accent),_var(--accent))_no-repeat_left_/_0%_100%,_var(--surface-3)] [transition:background-size_var(--dur-slow)_var(--ease-out)] data-[state=done]:[background-size:100%_100%] data-[state=active]:[background-size:100%_100%]"
              data-state={staat(index)}
              aria-current={staat(index) === "active" ? "step" : undefined}
              aria-label={tekstVan(step.label) || undefined}
            />
          ))}
        </ol>
      </div>
    );
  }

  if (variant === "ring") {
    const stuk = 100 / Math.max(n, 1);
    const volgende = steps[current + 1];
    return (
      <div ref={ref} className={cn("ui-stepper-ring flex items-center gap-[14px]", className)} data-variant={variant} data-done={klaar ? "" : undefined} role="group" aria-label={t.label} {...rest}>
        <div className="relative grid place-items-center flex-none w-[72px] h-[72px] [&_svg]:absolute [&_svg]:inset-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:[transform:rotate(-90deg)]">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            {steps.map((_, index) => (
              <React.Fragment key={index}>
                <circle className="[fill:none] [stroke-width:5] [stroke-linecap:round] stroke-surface-3" cx="32" cy="32" r="27" pathLength={100} strokeDasharray={`${stuk - 4} 100`} strokeDashoffset={-index * stuk - 2} />
                <circle
                  className="[fill:none] [stroke-width:5] [stroke-linecap:round] stroke-accent [transition:stroke-dasharray_var(--dur-slow)_var(--ease-out),_stroke_var(--dur-slow)] [.ui-stepper-ring[data-done]_&]:stroke-green"
                  data-state={staat(index)}
                  cx="32"
                  cy="32"
                  r="27"
                  pathLength={100}
                  strokeDasharray={`${index <= current ? stuk - 4 : 0} 100`}
                  strokeDashoffset={-index * stuk - 2}
                />
              </React.Fragment>
            ))}
          </svg>
          <span className="text-[22px] font-bold text-text [animation:lui-stepper-rol_var(--dur-slow)_var(--ease-out)] [.ui-stepper-ring[data-done]_&]:text-green motion-reduce:[animation:none]" key={klaar ? "klaar" : current}>
            {klaar ? <Icon name="check" size={20} strokeWidth={3} /> : current + 1}
          </span>
        </div>
        <div className="grid gap-[2px] min-w-0">
          <span className="text-[11px] font-semibold text-text-3 uppercase tracking-[.04em]">{stapTekst}</span>
          <span className="text-[16px] font-[650] text-text [.ui-stepper-ring[data-done]_&]:text-green" aria-current="step">
            {huidig}
          </span>
          {!klaar && volgende && <span className="text-[12px] text-text-3">{vul(t.next, { label: tekstVan(volgende.label) })}</span>}
        </div>
      </div>
    );
  }

  if (variant === "tracking") {
    const plek = n <= 1 ? 100 : (Math.min(current, n - 1) / (n - 1)) * 100;
    return (
      <div
        ref={ref}
        className={cn("grid gap-[10px] w-full pt-[26px]", className)}
        data-variant={variant}
        role="group"
        aria-label={t.label}
        {...rest}
        style={{ ...rest.style, ["--lui-stepper-p" as string]: `${plek}%` }}
      >
        <div className="relative h-[4px] my-0 mx-[6px] rounded-full bg-surface-3" aria-hidden="true">
          <span className="absolute inset-[0_auto_0_0] w-[var(--lui-stepper-p)] rounded-[inherit] bg-accent [transition:width_var(--dur-slow)_var(--ease-out)]" />
          <span className="absolute bottom-[7px] left-[var(--lui-stepper-p)] grid place-items-center w-[30px] h-[22px] ml-[-15px] rounded-sm bg-accent text-accent-fg [transition:left_var(--dur-slow)_var(--ease-out)]">
            <Icon name="truck" size={18} />
          </span>
        </div>
        <ol className="flex justify-between m-[-8px_0_0] p-[0_0_22px] list-none">
          {steps.map((step, index) => (
            <li key={index} className="ui-stepper-track-step relative w-[12px] h-[12px]" data-state={staat(index)} aria-current={staat(index) === "active" ? "step" : undefined}>
              <span className="block w-[12px] h-[12px] rounded-full bg-surface border-[2px] border-solid border-border-strong [transition:background_var(--dur-slow),_border-color_var(--dur-slow)] [.ui-stepper-track-step[data-state='done']_&]:bg-accent [.ui-stepper-track-step[data-state='done']_&]:border-accent [.ui-stepper-track-step[data-state='active']_&]:bg-accent [.ui-stepper-track-step[data-state='active']_&]:border-accent" aria-hidden="true" />
              <span className="absolute top-[19px] left-[50%] [transform:translateX(-50%)] text-[11px] text-text-3 whitespace-nowrap [.ui-stepper-track-step:first-child_&]:left-0 [.ui-stepper-track-step:first-child_&]:[transform:none] [.ui-stepper-track-step:last-child_&]:left-auto [.ui-stepper-track-step:last-child_&]:right-0 [.ui-stepper-track-step:last-child_&]:[transform:none] [.ui-stepper-track-step[data-state='active']_&]:text-text [.ui-stepper-track-step[data-state='active']_&]:font-[650]">{step.label}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (variant === "breadcrumb") {
    return (
      <div ref={ref} className={cn("flex w-full", className)} data-variant={variant} role="list" aria-label={t.label} {...rest}>
        {steps.map((step, index) => (
          <div key={index} className="ui-stepper-crumb-item flex [flex:1_1_auto] min-w-0 ml-[-6px] first:ml-0" role="listitem">
            <button
              type="button"
              className="flex items-center justify-center gap-[6px] w-full min-w-0 h-[32px] p-[0_12px_0_17px] border-0 text-[12px] font-semibold whitespace-nowrap cursor-default [clip-path:polygon(0_0,_calc(100%_-_10px)_0,_100%_50%,_calc(100%_-_10px)_100%,_0_100%,_10px_50%)] [background:linear-gradient(var(--accent),_var(--accent))_no-repeat_left_/_0%_100%,_var(--surface-3)] text-text-3 [transition:background-size_var(--dur-slow)_var(--ease-out),_color_var(--dur-slow)] [.ui-stepper-crumb-item:first-child_&]:[clip-path:polygon(0_0,_calc(100%_-_10px)_0,_100%_50%,_calc(100%_-_10px)_100%,_0_100%)] [.ui-stepper-crumb-item:first-child_&]:rounded-[var(--r-sm)_0_0_var(--r-sm)] [.ui-stepper-crumb-item:first-child_&]:pl-[12px] [&>span]:overflow-hidden [&>span]:text-ellipsis [&_svg]:flex-none [&_svg]:w-[13px] [&_svg]:h-[13px] [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:[text-decoration:underline] data-[state=done]:[background-size:100%_100%] data-[state=done]:text-accent-fg data-[state=active]:[background-size:100%_100%] data-[state=active]:text-accent-fg data-[state=done]:opacity-[.82]"
              data-state={staat(index)}
              disabled={!klikbaar(index)}
              aria-current={staat(index) === "active" ? "step" : undefined}
              onClick={() => klikbaar(index) && onStepClick?.(index)}
            >
              {staat(index) === "done" ? <Icon name="check" size={13} strokeWidth={3} /> : step.icon}
              <span>{step.label}</span>
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "icons") {
    return (
      <div ref={ref} className={cn("flex items-start w-full", className)} data-variant={variant} role="list" aria-label={t.label} {...rest}>
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            {index > 0 && <span className="flex-1 min-w-[12px] h-0 m-[19px_6px_0] border-t-[2px] border-dotted border-t-border-strong [transition:border-color_var(--dur-slow)] data-[state=done]:border-t-accent" data-state={staat(index - 1)} aria-hidden="true" />}
            <div className="flex flex-none" role="listitem">
              <button
                type="button"
                className="ui-stepper-icon grid [justify-items:center] gap-[6px] p-0 border-0 bg-transparent text-text-3 cursor-default [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-md"
                data-state={staat(index)}
                disabled={!klikbaar(index)}
                aria-current={staat(index) === "active" ? "step" : undefined}
                onClick={() => klikbaar(index) && onStepClick?.(index)}
              >
                <span className="relative grid place-items-center w-[38px] h-[38px] rounded-md border-[1.5px] border-solid border-border-strong bg-surface text-text-3 text-[13px] font-[650] [transition:background_var(--dur-slow),_border-color_var(--dur-slow),_color_var(--dur-slow),_transform_var(--dur)_var(--ease-pop)] [&_svg]:w-[18px] [&_svg]:h-[18px] [.ui-stepper-icon[data-state='active']_&]:bg-accent [.ui-stepper-icon[data-state='active']_&]:border-accent [.ui-stepper-icon[data-state='active']_&]:text-accent-fg [.ui-stepper-icon[data-state='active']_&]:[transform:scale(1.08)] [.ui-stepper-icon[data-state='done']_&]:bg-[color:var(--accent-soft)] [.ui-stepper-icon[data-state='done']_&]:border-[color:var(--accent-soft)] [.ui-stepper-icon[data-state='done']_&]:text-[color:var(--accent-text)]">
                  {step.icon ?? index + 1}
                  {staat(index) === "done" && (
                    <span className="absolute top-[-5px] right-[-5px] grid place-items-center w-[15px] h-[15px] rounded-full bg-green text-[color:#fff] shadow-[0_0_0_2px_var(--surface)] [animation:lui-stepper-plop_var(--dur)_var(--ease-pop)] [&_svg]:w-[9px] [&_svg]:h-[9px] motion-reduce:[animation:none]" aria-hidden="true">
                      <Icon name="check" size={9} strokeWidth={3.5} />
                    </span>
                  )}
                </span>
                <span className="text-[11.5px] font-semibold whitespace-nowrap [.ui-stepper-icon[data-state='active']_&]:text-text [.ui-stepper-icon[data-state='done']_&]:text-text-2">{step.label}</span>
              </button>
            </div>
          </React.Fragment>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("flex min-w-0", `${KLASSEN_STEPPER[String(orientation)] ?? ""}`, className)}
      data-variant="numbered"
      role="list"
      aria-label={t.label}
      {...rest}
    >
      {steps.map((step, index) => {
        const state = staat(index);
        const clickable = klikbaar(index);

        return (
          <div key={index} className={cn("flex items-center min-w-0 [.ui-stepper-horizontal_&]:flex-1 [.ui-stepper-horizontal_&]:last:flex-none [.ui-stepper-vertical_&]:flex-col [.ui-stepper-vertical_&]:items-start [.ui-stepper-vertical_&]:w-full", `${KLASSEN_STEP_2[String(state)] ?? ""}`)} role="listitem">
            <button
              type="button"
              className="flex items-center gap-[11px] border-0 bg-transparent p-0 text-left cursor-default min-w-0 [&:not(:disabled)]:cursor-pointer focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-sm"
              disabled={!clickable}
              aria-current={state === "active" ? "step" : undefined}
              onClick={() => clickable && onStepClick?.(index)}
            >
              <span className="grid place-items-center flex-none w-[30px] h-[30px] rounded-full text-[13px] font-[650] border-[1.5px] border-solid border-border-strong bg-surface text-text-3 [transition:background_var(--dur-slow),_border-color_var(--dur-slow),_color_var(--dur-slow),_box-shadow_var(--dur-slow)] [.ui-step-active_&]:bg-accent [.ui-step-active_&]:border-accent [.ui-step-active_&]:text-accent-fg [.ui-step-active_&]:shadow-ring [.ui-step-done_&]:bg-accent-tint-2 [.ui-step-done_&]:border-accent-border [.ui-step-done_&]:text-accent-active">
                {state === "done" ? <Icon name="check" size={14} strokeWidth={3} /> : index + 1}
              </span>
              <span className="flex flex-col min-w-0 max-[720px]:[.ui-stepper-horizontal_&]:hidden">
                <span className="text-[13px] font-semibold text-text-3 whitespace-nowrap [.ui-step-active_&]:text-text [.ui-step-done_&]:text-text-2">{step.label}</span>
                {step.description && <span className="text-[11.5px] text-text-3">{step.description}</span>}
              </span>
            </button>
            {index < steps.length - 1 && <span className="bg-border-strong rounded-[2px] [transition:background_var(--dur-slow)] [.ui-stepper-horizontal_&]:flex-1 [.ui-stepper-horizontal_&]:h-[1.5px] [.ui-stepper-horizontal_&]:my-0 [.ui-stepper-horizontal_&]:mx-[12px] [.ui-stepper-vertical_&]:w-[1.5px] [.ui-stepper-vertical_&]:h-[26px] [.ui-stepper-vertical_&]:m-[6px_0_6px_14px] [.ui-step-done_&]:bg-accent-border max-[720px]:[.ui-stepper-horizontal_&]:my-0 max-[720px]:[.ui-stepper-horizontal_&]:mx-[6px]" aria-hidden="true" />}
          </div>
        );
      })}
    </div>
  );
});
