"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface JellySliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Naam voor schermlezers. */
  label?: string;
  /** Toon de waarde rechts in de gleuf. */
  showValue?: boolean;
  format?: (value: number) => string;
  disabled?: boolean;
  /** Hoe sterk de vulling doorbuigt bij snel slepen (0 = niet). */
  wobble?: number;
}

/**
 * JellySlider — schuifregelaar in een gleuf waarvan de vulling als gelei doorbuigt als je
 * sleept, en daarna naveert tot hij weer recht staat. Onder de motorkap een gewone
 * range-input, dus toetsenbord en schermlezers werken zoals verwacht.
 */
export const JellySlider = React.forwardRef<HTMLDivElement, JellySliderProps>(function JellySlider(
  { value, defaultValue = 48, onValueChange, min = 0, max = 100, step = 1, label = "Waarde", showValue = true, format, disabled, wobble = 1, className, ...rest },
  ref
) {
  const [eigen, setEigen] = React.useState(defaultValue);
  const v = Math.min(max, Math.max(min, value ?? eigen));
  const deel = max === min ? 0 : (v - min) / (max - min);
  const [buig, setBuig] = React.useState(0);
  const sim = React.useRef({ pos: 0, snel: 0, raf: 0 });
  const vorige = React.useRef(v);

  const lus = React.useCallback(() => {
    const s = sim.current;
    s.snel += (-170 * s.pos - 13 * s.snel) / 60;
    s.pos += s.snel / 60;
    if (Math.abs(s.pos) < 0.05 && Math.abs(s.snel) < 0.05) {
      s.pos = 0; s.snel = 0; s.raf = 0; setBuig(0);
      return;
    }
    setBuig(s.pos);
    s.raf = requestAnimationFrame(lus);
  }, []);

  React.useEffect(() => {
    const verschil = v - vorige.current;
    vorige.current = v;
    if (!verschil || !wobble || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const s = sim.current;
    s.snel += Math.max(-60, Math.min(60, (verschil / (max - min)) * 400 * wobble));
    if (!s.raf) s.raf = requestAnimationFrame(lus);
  }, [v, min, max, wobble, lus]);

  React.useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const b = Math.max(-9, Math.min(9, buig));
  const x = Math.max(16, deel * 300);
  const pad = `M0 8 Q${x / 2} ${8 - b} ${x} 8 L${x} 32 Q${x / 2} ${32 - b * 0.6} 0 32 Z`;
  const tekst = format ? format(v) : `${Math.round(v)}%`;

  return (
    <div ref={ref} data-end={deel > 0.72 ? "" : undefined} className={cn("lui-jelly", className)} data-disabled={disabled ? "" : undefined} {...rest}>
      <svg className="lui-jelly-svg" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
        <path className="lui-jelly-fill" d={pad} />
      </svg>
      <span className="lui-jelly-knob" aria-hidden="true" style={{ left: `calc(${deel} * (100% - 26px) + 13px)` }} />
      {showValue ? <span className="lui-jelly-value" aria-hidden="true">{tekst}</span> : null}
      <input
        type="range"
        className="lui-jelly-input"
        min={min}
        max={max}
        step={step}
        value={v}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={tekst}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (value === undefined) setEigen(n);
          onValueChange?.(n);
        }}
      />
    </div>
  );
});
