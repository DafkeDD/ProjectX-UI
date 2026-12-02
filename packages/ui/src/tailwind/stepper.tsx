"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_STEPPER: Record<string, string> = {
  "horizontal": "ui-stepper-horizontal items-center gap-0",
  "vertical": "ui-stepper-vertical flex-col gap-0",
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
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: StepperStep[];
  /** Index van de actieve stap (0-based). */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** Klikbare stappen (bv. om terug te gaan). */
  onStepClick?: (index: number) => void;
}

/** Stepper — voortgang door een meerstapsflow. */
export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  { steps, current, orientation = "horizontal", onStepClick, className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("flex min-w-0", `${KLASSEN_STEPPER[String(orientation)] ?? ""}`, className)}
      role="list"
      aria-label="Voortgang"
      {...rest}
    >
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "active" : "todo";
        const clickable = Boolean(onStepClick) && index <= current;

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
