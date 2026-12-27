"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div ref={ref} data-end={deel > 0.72 ? "" : undefined} className={cn("ui-jelly relative w-full max-w-[320px] h-[40px] rounded-full bg-surface-3 shadow-[inset_0_1px_3px_color-mix(in_oklab,_var(--text)_14%,_transparent)] overflow-hidden [&:has(.ui-jelly-input:focus-visible)]:shadow-ring data-[disabled]:opacity-[.55]", className)} data-disabled={disabled ? "" : undefined} {...rest}>
      <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
        <path className="fill-accent" d={pad} />
      </svg>
      <span className="absolute top-[50%] w-[22px] h-[22px] m-[-11px_0_0_-11px] rounded-full bg-accent-fg border-[2px] border-solid border-accent pointer-events-none [transition:transform_var(--dur-fast)_var(--ease-out)] [.ui-jelly:active_&]:[transform:scale(1.12)]" aria-hidden="true" style={{ left: `calc(${deel} * (100% - 26px) + 13px)` }} />
      {showValue ? <span className="absolute right-[14px] top-[50%] [transform:translateY(-50%)] text-[12.5px] font-bold text-text-2 tabular-nums pointer-events-none [.ui-jelly[data-end]_&]:right-auto [.ui-jelly[data-end]_&]:left-[14px] [.ui-jelly[data-end]_&]:text-accent-fg" aria-hidden="true">{tekst}</span> : null}
      <input
        type="range"
        className="ui-jelly-input absolute inset-0 w-full h-full m-0 opacity-[0] cursor-grab active:cursor-grabbing [.ui-jelly[data-disabled]_&]:cursor-not-allowed"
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
