"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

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
      <div ref={ref} className={cn("lui-stepper-segments", className)} data-variant={variant} role="group" aria-label={t.label} {...rest}>
        <div className="lui-stepper-seg-head">
          <span className="lui-stepper-seg-count">{stapTekst}</span>
          <span className="lui-stepper-seg-current">{huidig}</span>
        </div>
        <ol className="lui-stepper-seg-bars">
          {steps.map((step, index) => (
            <li
              key={index}
              className="lui-stepper-seg"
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
      <div ref={ref} className={cn("lui-stepper-ring", className)} data-variant={variant} data-done={klaar ? "" : undefined} role="group" aria-label={t.label} {...rest}>
        <div className="lui-stepper-ring-dial">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            {steps.map((_, index) => (
              <React.Fragment key={index}>
                <circle className="lui-stepper-ring-track" cx="32" cy="32" r="27" pathLength={100} strokeDasharray={`${stuk - 4} 100`} strokeDashoffset={-index * stuk - 2} />
                <circle
                  className="lui-stepper-ring-arc"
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
          <span className="lui-stepper-ring-num" key={klaar ? "klaar" : current}>
            {klaar ? <Icon name="check" size={20} strokeWidth={3} /> : current + 1}
          </span>
        </div>
        <div className="lui-stepper-ring-text">
          <span className="lui-stepper-ring-count">{stapTekst}</span>
          <span className="lui-stepper-ring-label" aria-current="step">
            {huidig}
          </span>
          {!klaar && volgende && <span className="lui-stepper-ring-next">{vul(t.next, { label: tekstVan(volgende.label) })}</span>}
        </div>
      </div>
    );
  }

  if (variant === "tracking") {
    const plek = n <= 1 ? 100 : (Math.min(current, n - 1) / (n - 1)) * 100;
    return (
      <div
        ref={ref}
        className={cn("lui-stepper-tracking", className)}
        data-variant={variant}
        role="group"
        aria-label={t.label}
        {...rest}
        style={{ ...rest.style, ["--lui-stepper-p" as string]: `${plek}%` }}
      >
        <div className="lui-stepper-track" aria-hidden="true">
          <span className="lui-stepper-track-fill" />
          <span className="lui-stepper-van">
            <Icon name="truck" size={18} />
          </span>
        </div>
        <ol className="lui-stepper-track-steps">
          {steps.map((step, index) => (
            <li key={index} className="lui-stepper-track-step" data-state={staat(index)} aria-current={staat(index) === "active" ? "step" : undefined}>
              <span className="lui-stepper-track-dot" aria-hidden="true" />
              <span className="lui-stepper-track-label">{step.label}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (variant === "breadcrumb") {
    return (
      <div ref={ref} className={cn("lui-stepper-crumbs", className)} data-variant={variant} role="list" aria-label={t.label} {...rest}>
        {steps.map((step, index) => (
          <div key={index} className="lui-stepper-crumb-item" role="listitem">
            <button
              type="button"
              className="lui-stepper-crumb"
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
      <div ref={ref} className={cn("lui-stepper-icons", className)} data-variant={variant} role="list" aria-label={t.label} {...rest}>
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            {index > 0 && <span className="lui-stepper-icon-line" data-state={staat(index - 1)} aria-hidden="true" />}
            <div className="lui-stepper-icon-item" role="listitem">
              <button
                type="button"
                className="lui-stepper-icon"
                data-state={staat(index)}
                disabled={!klikbaar(index)}
                aria-current={staat(index) === "active" ? "step" : undefined}
                onClick={() => klikbaar(index) && onStepClick?.(index)}
              >
                <span className="lui-stepper-icon-tile">
                  {step.icon ?? index + 1}
                  {staat(index) === "done" && (
                    <span className="lui-stepper-icon-check" aria-hidden="true">
                      <Icon name="check" size={9} strokeWidth={3.5} />
                    </span>
                  )}
                </span>
                <span className="lui-stepper-icon-label">{step.label}</span>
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
      className={cn("lui-stepper", `lui-stepper-${orientation}`, className)}
      data-variant="numbered"
      role="list"
      aria-label={t.label}
      {...rest}
    >
      {steps.map((step, index) => {
        const state = staat(index);
        const clickable = klikbaar(index);

        return (
          <div key={index} className={cn("lui-step", `lui-step-${state}`)} role="listitem">
            <button
              type="button"
              className="lui-step-main"
              disabled={!clickable}
              aria-current={state === "active" ? "step" : undefined}
              onClick={() => clickable && onStepClick?.(index)}
            >
              <span className="lui-step-marker">
                {state === "done" ? <Icon name="check" size={14} strokeWidth={3} /> : index + 1}
              </span>
              <span className="lui-step-text">
                <span className="lui-step-label">{step.label}</span>
                {step.description && <span className="lui-step-description">{step.description}</span>}
              </span>
            </button>
            {index < steps.length - 1 && <span className="lui-step-line" aria-hidden="true" />}
          </div>
        );
      })}
    </div>
  );
});
