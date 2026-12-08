"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      <button type="button" className="lui-vslider-end" aria-label={naam} disabled={disabled} onClick={() => setHuidig(naar)}>
        {icoon ?? standaard}
      </button>
    );

  return (
    <div
      className={cn("lui-vslider", className)}
      data-disabled={disabled ? "" : undefined}
      style={{ ...style, ["--lui-vs-p" as string]: `${procent}%`, ["--lui-vs-tilt" as string]: `${helling}deg` }}
    >
      {rand(startIcon, <Icon name="volumeLow" size={18} />, min, `${ariaLabel}: minimum`)}
      <div className="lui-vslider-track">
        <span className="lui-vslider-fill" aria-hidden="true" />
        <span className="lui-vslider-bubble" aria-hidden="true">
          {format(huidig)}
        </span>
        <input
          ref={ref}
          type="range"
          className="lui-vslider-input"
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
