"use client";
import * as React from "react";
import { cn } from "./tw";
import { CountUp } from "./count-up";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_PROGRESS: Record<string, string> = {
  "wrap": "[--lui-progress-color:var(--accent)] flex flex-col gap-[7px] w-full",
  "head": "flex items-center justify-between gap-[12px]",
  "label": "text-[13px] font-[550] text-text-2",
  "value": "text-sm font-[650] text-text font-mono",
  "sm": "h-[5px]",
  "lg": "h-[12px]",
  "accent": "[--lui-progress-color:var(--accent)]",
  "green": "[--lui-progress-color:var(--green)]",
  "amber": "[--lui-progress-color:var(--amber)]",
  "red": "[--lui-progress-color:var(--red)]",
  "blue": "[--lui-progress-color:var(--blue)]",
  "bar": "h-full rounded-[inherit] bg-[color:var(--lui-progress-color)] [transition:width_.45s_var(--ease-out)] [&:not(.ui-progress-bar-indeterminate)]:[transform-origin:left] [&:not(.ui-progress-bar-indeterminate)]:[animation:lui-fill-x_.9s_var(--ease-out)_both] [&:not(.ui-progress-bar-indeterminate)]:relative [&:not(.ui-progress-bar-indeterminate)]:overflow-hidden [[dir='rtl']_&]:[&:not(.ui-progress-bar-indeterminate)]:[transform-origin:right] [&:not(.ui-progress-bar-indeterminate)]:after:content-[''] [&:not(.ui-progress-bar-indeterminate)]:after:absolute [&:not(.ui-progress-bar-indeterminate)]:after:inset-0 [&:not(.ui-progress-bar-indeterminate)]:after:bg-[linear-gradient(100deg,_transparent_30%,_rgb(255_255_255_/_.35)_50%,_transparent_70%)] [&:not(.ui-progress-bar-indeterminate)]:after:[transform:translateX(-100%)] [&:not(.ui-progress-bar-indeterminate)]:after:[animation:lui-progress-sheen_2.6s_var(--ease)_1s_infinite] motion-reduce:after:hidden",
  "bar-indeterminate": "ui-progress-bar-indeterminate w-[38%] absolute left-0 [animation:lui-progress-slide_1.15s_var(--ease)_infinite]",
  "circle": "relative inline-grid place-items-center [&_svg]:absolute [&_svg]:inset-0",
  "circle-track": "stroke-surface-3",
  "circle-bar": "[stroke:var(--lui-progress-color,_var(--accent))] [transition:stroke-dashoffset_.5s_var(--ease-out)] [animation:lui-progress-ring_1s_var(--ease-out)_both]",
  "circle-value": "text-sm font-bold text-text font-mono",
};

const KLASSEN_PROGRESS_2: Record<string, string> = {
  "wrap": "[--lui-progress-color:var(--accent)] flex flex-col gap-[7px] w-full",
  "head": "flex items-center justify-between gap-[12px]",
  "label": "text-[13px] font-[550] text-text-2",
  "value": "text-sm font-[650] text-text font-mono",
  "sm": "h-[5px]",
  "lg": "h-[12px]",
  "accent": "[--lui-progress-color:var(--accent)]",
  "green": "[--lui-progress-color:var(--green)]",
  "amber": "[--lui-progress-color:var(--amber)]",
  "red": "[--lui-progress-color:var(--red)]",
  "blue": "[--lui-progress-color:var(--blue)]",
  "bar": "h-full rounded-[inherit] bg-[color:var(--lui-progress-color)] [transition:width_.45s_var(--ease-out)] [&:not(.ui-progress-bar-indeterminate)]:[transform-origin:left] [&:not(.ui-progress-bar-indeterminate)]:[animation:lui-fill-x_.9s_var(--ease-out)_both] [&:not(.ui-progress-bar-indeterminate)]:relative [&:not(.ui-progress-bar-indeterminate)]:overflow-hidden [[dir='rtl']_&]:[&:not(.ui-progress-bar-indeterminate)]:[transform-origin:right] [&:not(.ui-progress-bar-indeterminate)]:after:content-[''] [&:not(.ui-progress-bar-indeterminate)]:after:absolute [&:not(.ui-progress-bar-indeterminate)]:after:inset-0 [&:not(.ui-progress-bar-indeterminate)]:after:bg-[linear-gradient(100deg,_transparent_30%,_rgb(255_255_255_/_.35)_50%,_transparent_70%)] [&:not(.ui-progress-bar-indeterminate)]:after:[transform:translateX(-100%)] [&:not(.ui-progress-bar-indeterminate)]:after:[animation:lui-progress-sheen_2.6s_var(--ease)_1s_infinite] motion-reduce:after:hidden",
  "bar-indeterminate": "ui-progress-bar-indeterminate w-[38%] absolute left-0 [animation:lui-progress-slide_1.15s_var(--ease)_infinite]",
  "circle": "relative inline-grid place-items-center [&_svg]:absolute [&_svg]:inset-0",
  "circle-track": "stroke-surface-3",
  "circle-bar": "[stroke:var(--lui-progress-color,_var(--accent))] [transition:stroke-dashoffset_.5s_var(--ease-out)] [animation:lui-progress-ring_1s_var(--ease-out)_both]",
  "circle-value": "text-sm font-bold text-text font-mono",
};

const KLASSEN_PROGRESS_3: Record<string, string> = {
  "wrap": "[--lui-progress-color:var(--accent)] flex flex-col gap-[7px] w-full",
  "head": "flex items-center justify-between gap-[12px]",
  "label": "text-[13px] font-[550] text-text-2",
  "value": "text-sm font-[650] text-text font-mono",
  "sm": "h-[5px]",
  "lg": "h-[12px]",
  "accent": "[--lui-progress-color:var(--accent)]",
  "green": "[--lui-progress-color:var(--green)]",
  "amber": "[--lui-progress-color:var(--amber)]",
  "red": "[--lui-progress-color:var(--red)]",
  "blue": "[--lui-progress-color:var(--blue)]",
  "bar": "h-full rounded-[inherit] bg-[color:var(--lui-progress-color)] [transition:width_.45s_var(--ease-out)] [&:not(.ui-progress-bar-indeterminate)]:[transform-origin:left] [&:not(.ui-progress-bar-indeterminate)]:[animation:lui-fill-x_.9s_var(--ease-out)_both] [&:not(.ui-progress-bar-indeterminate)]:relative [&:not(.ui-progress-bar-indeterminate)]:overflow-hidden [[dir='rtl']_&]:[&:not(.ui-progress-bar-indeterminate)]:[transform-origin:right] [&:not(.ui-progress-bar-indeterminate)]:after:content-[''] [&:not(.ui-progress-bar-indeterminate)]:after:absolute [&:not(.ui-progress-bar-indeterminate)]:after:inset-0 [&:not(.ui-progress-bar-indeterminate)]:after:bg-[linear-gradient(100deg,_transparent_30%,_rgb(255_255_255_/_.35)_50%,_transparent_70%)] [&:not(.ui-progress-bar-indeterminate)]:after:[transform:translateX(-100%)] [&:not(.ui-progress-bar-indeterminate)]:after:[animation:lui-progress-sheen_2.6s_var(--ease)_1s_infinite] motion-reduce:after:hidden",
  "bar-indeterminate": "ui-progress-bar-indeterminate w-[38%] absolute left-0 [animation:lui-progress-slide_1.15s_var(--ease)_infinite]",
  "circle": "relative inline-grid place-items-center [&_svg]:absolute [&_svg]:inset-0",
  "circle-track": "stroke-surface-3",
  "circle-bar": "[stroke:var(--lui-progress-color,_var(--accent))] [transition:stroke-dashoffset_.5s_var(--ease-out)] [animation:lui-progress-ring_1s_var(--ease-out)_both]",
  "circle-value": "text-sm font-bold text-text font-mono",
};

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Waarde tussen 0 en `max`. Laat weg voor een onbepaalde balk. */
  value?: number;
  max?: number;
  tone?: "accent" | "green" | "amber" | "red" | "blue";
  size?: "sm" | "md" | "lg";
  /** Label boven de balk. */
  label?: React.ReactNode;
  /** Toont het percentage rechtsboven. */
  showValue?: boolean;
}

/** Progress — voortgangsbalk, bepaald of onbepaald. */
export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { value, max = 100, tone = "accent", size = "md", label, showValue, className, ...rest },
  ref
) {
  const indeterminate = value === undefined || value === null;
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div ref={ref} className={cn("[--lui-progress-color:var(--accent)] flex flex-col gap-[7px] w-full", className)} {...rest}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-[12px]">
          {label && <span className="text-[13px] font-[550] text-text-2">{label}</span>}
          {showValue && !indeterminate && (
            <span className="text-sm font-[650] text-text font-mono">
              <CountUp value={Math.round(percent)} />%
            </span>
          )}
        </div>
      )}
      <div
        className={cn("[--lui-progress-color:var(--accent)] relative w-full h-[8px] overflow-hidden bg-surface-3 rounded-full", `${KLASSEN_PROGRESS[String(size)] ?? ""}`, `${KLASSEN_PROGRESS_2[String(tone)] ?? ""}`)}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
      >
        <div
          className={cn("h-full rounded-[inherit] bg-[color:var(--lui-progress-color)] [transition:width_.45s_var(--ease-out)] [&:not(.ui-progress-bar-indeterminate)]:[transform-origin:left] [&:not(.ui-progress-bar-indeterminate)]:[animation:lui-fill-x_.9s_var(--ease-out)_both] [&:not(.ui-progress-bar-indeterminate)]:relative [&:not(.ui-progress-bar-indeterminate)]:overflow-hidden [[dir='rtl']_&]:[&:not(.ui-progress-bar-indeterminate)]:[transform-origin:right] [&:not(.ui-progress-bar-indeterminate)]:after:content-[''] [&:not(.ui-progress-bar-indeterminate)]:after:absolute [&:not(.ui-progress-bar-indeterminate)]:after:inset-0 [&:not(.ui-progress-bar-indeterminate)]:after:bg-[linear-gradient(100deg,_transparent_30%,_rgb(255_255_255_/_.35)_50%,_transparent_70%)] [&:not(.ui-progress-bar-indeterminate)]:after:[transform:translateX(-100%)] [&:not(.ui-progress-bar-indeterminate)]:after:[animation:lui-progress-sheen_2.6s_var(--ease)_1s_infinite] motion-reduce:after:hidden", indeterminate && "ui-progress-bar-indeterminate w-[38%] absolute left-0 [animation:lui-progress-slide_1.15s_var(--ease)_infinite]")}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  );
});

export interface ProgressCircleProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  size?: number;
  thickness?: number;
  tone?: "accent" | "green" | "amber" | "red" | "blue";
  /** Toont het percentage in het midden. */
  showValue?: boolean;
}

/** ProgressCircle — ronde voortgangsindicator. */
export const ProgressCircle = React.forwardRef<HTMLDivElement, ProgressCircleProps>(
  function ProgressCircle(
    { value = 0, max = 100, size = 56, thickness = 5, tone = "accent", showValue, className, ...rest },
    ref
  ) {
    const percent = Math.min(100, Math.max(0, (value / max) * 100));
    const radius = (size - thickness) / 2;
    const circumference = 2 * Math.PI * radius;

    return (
      <div
        ref={ref}
        className={cn("relative inline-grid place-items-center [&_svg]:absolute [&_svg]:inset-0", `${KLASSEN_PROGRESS_3[String(tone)] ?? ""}`, className)}
        style={{ width: size, height: size }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        {...rest}
      >
        <svg width={size} height={size}>
          <circle
            className="stroke-surface-3"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={thickness}
            fill="none"
          />
          <circle
            className="[stroke:var(--lui-progress-color,_var(--accent))] [transition:stroke-dashoffset_.5s_var(--ease-out)] [animation:lui-progress-ring_1s_var(--ease-out)_both]"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={thickness}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (percent / 100) * circumference}
            style={{ "--lui-circ": circumference } as React.CSSProperties}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        {showValue && (
          <span className="text-sm font-bold text-text font-mono">
            <CountUp value={Math.round(percent)} />%
          </span>
        )}
      </div>
    );
  }
);
