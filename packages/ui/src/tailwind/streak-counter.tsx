"use client";
import * as React from "react";
import { cn } from "./tw";

export interface StreakCounterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Aantal dagen op rij. */
  count: number;
  /** Bolletjes voor de laatste dagen: true = gehaald. Standaard de laatste 5 volgens count. */
  days?: boolean[];
  /** Naam voor schermlezers; {count} wordt het aantal. */
  label?: string;
  size?: "sm" | "md" | "lg";
}

const vlam = (
  <svg viewBox="0 0 32 40" aria-hidden="true" className="h-full w-auto">
    <path className="fill-text-3 [transition:fill_var(--dur)_var(--ease)] [.ui-streak[data-active]_&]:fill-amber" d="M16 1c1.5 6.5 9 10.5 11.8 17.4C31 26 27.6 39 16 39S1 30.4 3.7 22.6c1.3-3.8 4-5.8 4.9-9.2.8 3.4 2.3 5.4 4.2 6.2C11.4 12.6 13.5 6.3 16 1Z" />
    <path className="fill-surface-3 [transition:fill_var(--dur)_var(--ease)] [.ui-streak[data-active]_&]:fill-red" d="M16 18.5c1.2 4 6.3 6.6 6.3 11.6 0 4.5-2.9 7.4-6.3 7.4s-6.3-2.7-6.3-6.7c0-3 1.8-4.6 2.9-6.4.6 1.6 1.4 2.6 2.4 3-.5-3.6.1-6.5 1-8.9Z" />
  </svg>
);

/**
 * StreakCounter — een vlammetje met het aantal dagen op rij en bolletjes voor de laatste dagen.
 * Stijgt het aantal, dan springt de vlam op en rolt het getal omhoog. Effen kleuren, geen gloed.
 */
export const StreakCounter = React.forwardRef<HTMLDivElement, StreakCounterProps>(function StreakCounter(
  { count, days, label = "{count} dagen op rij", size = "md", className, ...rest },
  ref
) {
  const dagen = days ?? Array.from({ length: 5 }, (_, i) => i >= 5 - Math.min(5, count));
  const vorige = React.useRef(count);
  const [beurt, setBeurt] = React.useState(0);
  React.useEffect(() => {
    if (count > vorige.current) setBeurt((b) => b + 1);
    vorige.current = count;
  }, [count]);

  return (
    <div
      ref={ref}
      className={cn("ui-streak [--lui-streak-h:44px] inline-flex flex-col items-center gap-[12px] text-text data-[size=sm]:[--lui-streak-h:28px] data-[size=sm]:gap-[8px] data-[size=lg]:[--lui-streak-h:64px]", className)}
      data-size={size}
      data-active={count > 0 ? "" : undefined}
      role="img"
      aria-label={label.replace("{count}", String(count))}
      {...rest}
    >
      <span className="inline-flex items-center gap-[calc(var(--lui-streak-h)_*_.3)]">
        <span className="inline-flex h-[var(--lui-streak-h)] [transform-origin:50%_100%] data-[pop]:[animation:lui-streak-flam_.6s_var(--ease-pop)] motion-reduce:[animation:none]!" key={`v${beurt}`} data-pop={beurt ? "" : undefined}>
          {vlam}
        </span>
        <span className="inline-block text-[length:calc(var(--lui-streak-h)_*_.9)] leading-[1] font-[800] tabular-nums tracking-[-.03em] data-[pop]:[animation:lui-streak-rol_.45s_var(--ease-out)] motion-reduce:[animation:none]!" key={`n${beurt}`} data-pop={beurt ? "" : undefined}>
          {count}
        </span>
      </span>
      <span className="inline-flex gap-[calc(var(--lui-streak-h)_*_.2)] [&_i]:w-[calc(var(--lui-streak-h)_*_.26)] [&_i]:h-[calc(var(--lui-streak-h)_*_.26)] [&_i]:rounded-full [&_i]:bg-surface-3 [&_i]:[transition:background_var(--dur)_var(--ease),_transform_var(--dur)_var(--ease-pop)] [&_i[data-on]]:bg-amber [&_i[data-on][data-last]]:bg-red [&_i[data-on][data-last]]:[transform:scale(1.15)]" aria-hidden="true">
        {dagen.map((aan, i) => (
          <i key={i} data-on={aan ? "" : undefined} data-last={i === dagen.length - 1 ? "" : undefined} />
        ))}
      </span>
    </div>
  );
});
