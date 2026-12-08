"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface VelocitySliderProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Icoon links en rechts; `null` verbergt het. Een klik erop zet de waarde op min of max. */
  startIcon?: React.ReactNode | null;
  endIcon?: React.ReactNode | null;
  /** Opmaak van het getal in het wolkje. */
  format?: (value: number) => string;
  /** Hoe sterk het wolkje meehelt met de snelheid (graden per eenheid per 10 ms). */
  tilt?: number;
}

/**
 * VelocitySlider — schuifregelaar met een wolkje boven de knop dat meehelt met hoe snel je
 * sleept, en weer rechtveert als je stopt. Gebouwd op een echte <input type="range">.
 */
export const VelocitySlider = React.forwardRef<HTMLInputElement, VelocitySliderProps>(function VelocitySlider(
  {
    value,
    defaultValue = 50,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    startIcon,
    endIcon,
    format = String,
    tilt = 1.4,
    className,
    style,
    disabled,
    "aria-label": ariaLabel = "Volume",
    ...rest
  },
  ref
) {
  const [huidig, setHuidig] = useControllableState<number>({ value, defaultValue, onChange: onValueChange });
  const [helling, setHelling] = React.useState(0);
  const laatste = React.useRef<{ v: number; t: number } | null>(null);
  const rust = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(rust.current), []);

  const procent = ((huidig - min) / (max - min || 1)) * 100;

  const zet = (nieuw: number) => {
    const nu = performance.now();
    const vorig = laatste.current;
    if (vorig) {
      const dt = Math.max(8, nu - vorig.t);
      const snelheid = ((nieuw - vorig.v) / dt) * 10;
      setHelling(Math.max(-28, Math.min(28, -snelheid * tilt)));
    }
    laatste.current = { v: nieuw, t: nu };
    window.clearTimeout(rust.current);
    rust.current = window.setTimeout(() => {
      setHelling(0);
      laatste.current = null;
    }, 140);
    setHuidig(nieuw);
  };

  const rand = (icoon: React.ReactNode | null | undefined, standaard: React.ReactNode, naar: number, naam: string) =>
    icoon === null ? null : (
      <button type="button" className="flex-none grid place-items-center w-[30px] h-[30px] p-0 border-0 rounded-full bg-transparent text-text-2 cursor-pointer [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={naam} disabled={disabled} onClick={() => setHuidig(naar)}>
        {icoon ?? standaard}
      </button>
    );

  return (
    <div
      className={cn("[--lui-vs-p:50%] [--lui-vs-tilt:0deg] flex items-center gap-[10px] w-full min-w-[160px] pt-[34px] data-[disabled]:opacity-[.5]", className)}
      data-disabled={disabled ? "" : undefined}
      style={{ ...style, ["--lui-vs-p" as string]: `${procent}%`, ["--lui-vs-tilt" as string]: `${helling}deg` }}
    >
      {rand(startIcon, <Icon name="volumeLow" size={18} />, min, `${ariaLabel}: minimum`)}
      <div className="ui-vslider-track relative flex-1 h-[22px] flex items-center before:content-[''] before:absolute before:left-0 before:right-0 before:h-[6px] before:rounded-full before:bg-surface-3">
        <span className="absolute left-0 w-[var(--lui-vs-p)] h-[6px] rounded-full bg-accent" aria-hidden="true" />
        <span className="absolute bottom-[calc(100%_+_6px)] left-[var(--lui-vs-p)] min-w-[34px] py-[3px] px-[8px] rounded-md bg-accent text-accent-fg text-center text-[12px] font-[750] tabular-nums leading-[1.3] [transform:translateX(-50%)_rotate(var(--lui-vs-tilt))_scale(.85)] [transform-origin:50%_130%] opacity-[0] pointer-events-none [transition:transform_.35s_var(--ease-pop),_opacity_var(--dur)_var(--ease)] after:content-[''] after:absolute after:left-[50%] after:bottom-[-4px] after:w-[8px] after:h-[8px] after:ml-[-4px] after:bg-[color:inherit] after:[transform:rotate(45deg)] after:rounded-[1px] [.ui-vslider-track:hover_&]:opacity-[1] [.ui-vslider-track:hover_&]:[transform:translateX(-50%)_rotate(var(--lui-vs-tilt))] [.ui-vslider-track:focus-within_&]:opacity-[1] [.ui-vslider-track:focus-within_&]:[transform:translateX(-50%)_rotate(var(--lui-vs-tilt))] [.ui-vslider-track:active_&]:opacity-[1] [.ui-vslider-track:active_&]:[transform:translateX(-50%)_rotate(var(--lui-vs-tilt))] motion-reduce:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:[--lui-vs-tilt:0deg]" aria-hidden="true">
          {format(huidig)}
        </span>
        <input
          ref={ref}
          type="range"
          className="relative z-[1] w-full h-[22px] m-0 bg-transparent cursor-pointer [appearance:none] [-webkit-appearance:none] disabled:cursor-default focus:outline-none [&::-webkit-slider-thumb]:[-webkit-appearance:none] [&::-webkit-slider-thumb]:[appearance:none] [&::-webkit-slider-thumb]:w-[20px] [&::-webkit-slider-thumb]:h-[20px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:border-[2px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:[transition:transform_var(--dur-fast)_var(--ease)] [&::-moz-range-thumb]:w-[16px] [&::-moz-range-thumb]:h-[16px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:border-[2px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-accent [&::-moz-range-thumb]:shadow-sm active:[&::-webkit-slider-thumb]:[transform:scale(1.15)] focus-visible:[&::-webkit-slider-thumb]:shadow-ring focus-visible:[&::-moz-range-thumb]:shadow-ring"
          min={min}
          max={max}
          step={step}
          value={huidig}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-valuetext={format(huidig)}
          onChange={(event) => zet(Number(event.target.value))}
          {...rest}
        />
      </div>
      {rand(endIcon, <Icon name="volume" size={18} />, max, `${ariaLabel}: maximum`)}
    </div>
  );
});
