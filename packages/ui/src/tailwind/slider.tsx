"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SLIDER: Record<string, string> = {
  "green": "[--lui-slider-color:var(--green)]",
  "amber": "[--lui-slider-color:var(--amber)]",
  "red": "[--lui-slider-color:var(--red)]",
  "value": "self-end text-sm font-[650] text-text font-mono",
  "input": "[-webkit-appearance:none] [appearance:none] w-full h-[20px] bg-transparent cursor-pointer m-0 focus:outline-none [&::-webkit-slider-runnable-track]:h-[6px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(_to_right,_var(--lui-slider-color)_0_var(--lui-slider-fill),_var(--surface-3)_var(--lui-slider-fill)_100%_)] [&::-webkit-slider-runnable-track]:border [&::-webkit-slider-runnable-track]:border-solid [&::-webkit-slider-runnable-track]:border-border [&::-moz-range-track]:h-[6px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(_to_right,_var(--lui-slider-color)_0_var(--lui-slider-fill),_var(--surface-3)_var(--lui-slider-fill)_100%_)] [&::-moz-range-track]:border [&::-moz-range-track]:border-solid [&::-moz-range-track]:border-border [&::-webkit-slider-thumb]:[-webkit-appearance:none] [&::-webkit-slider-thumb]:[appearance:none] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:mt-[-7px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:border-[2px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-[color:var(--lui-slider-color)] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:[transition:box-shadow_var(--dur-fast),_transform_var(--dur-fast)] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:border-[2px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-[color:var(--lui-slider-color)] [&::-moz-range-thumb]:shadow-sm hover:[&::-webkit-slider-thumb]:[transform:scale(1.08)] focus-visible:[&::-webkit-slider-thumb]:shadow-ring focus-visible:[&::-moz-range-thumb]:shadow-ring [.ui-slider-disabled_&]:cursor-not-allowed",
  "disabled": "ui-slider-disabled opacity-[.55]",
};

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Toont de actuele waarde rechtsboven. */
  showValue?: boolean;
  /** Formatteert de getoonde waarde, bv. (v) => `${v}%`. */
  format?: (value: number) => string;
  tone?: "accent" | "green" | "amber" | "red";
}

/** Slider — schuifregelaar bovenop een echte <input type="range">. */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    value,
    defaultValue = 0,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    showValue,
    format,
    tone = "accent",
    className,
    disabled,
    ...rest
  },
  ref
) {
  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const percent = max === min ? 0 : ((current - min) / (max - min)) * 100;

  return (
    <div className={cn("[--lui-slider-color:var(--accent)] flex flex-col gap-[8px] w-full", `${KLASSEN_SLIDER[String(tone)] ?? ""}`, disabled && "ui-slider-disabled opacity-[.55]", className)}>
      {showValue && (
        <div className="self-end text-sm font-[650] text-text font-mono">{format ? format(current) : current}</div>
      )}
      <input
        ref={ref}
        type="range"
        className="[-webkit-appearance:none] [appearance:none] w-full h-[20px] bg-transparent cursor-pointer m-0 focus:outline-none [&::-webkit-slider-runnable-track]:h-[6px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(_to_right,_var(--lui-slider-color)_0_var(--lui-slider-fill),_var(--surface-3)_var(--lui-slider-fill)_100%_)] [&::-webkit-slider-runnable-track]:border [&::-webkit-slider-runnable-track]:border-solid [&::-webkit-slider-runnable-track]:border-border [&::-moz-range-track]:h-[6px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(_to_right,_var(--lui-slider-color)_0_var(--lui-slider-fill),_var(--surface-3)_var(--lui-slider-fill)_100%_)] [&::-moz-range-track]:border [&::-moz-range-track]:border-solid [&::-moz-range-track]:border-border [&::-webkit-slider-thumb]:[-webkit-appearance:none] [&::-webkit-slider-thumb]:[appearance:none] [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:mt-[-7px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:border-[2px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-[color:var(--lui-slider-color)] [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:[transition:box-shadow_var(--dur-fast),_transform_var(--dur-fast)] [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:border-[2px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-[color:var(--lui-slider-color)] [&::-moz-range-thumb]:shadow-sm hover:[&::-webkit-slider-thumb]:[transform:scale(1.08)] focus-visible:[&::-webkit-slider-thumb]:shadow-ring focus-visible:[&::-moz-range-thumb]:shadow-ring [.ui-slider-disabled_&]:cursor-not-allowed"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        style={{ ["--lui-slider-fill" as string]: `${percent}%` }}
        onChange={(event) => setCurrent(Number(event.target.value))}
        {...rest}
      />
    </div>
  );
});
