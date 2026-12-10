"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface ScrollSnapProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Richting van het scrollen. */
  axis?: "y" | "x";
  /** Toont bolletjes om naar een sectie te springen. */
  dots?: boolean;
  /** Naam van elke sectie voor de bolletjes; {n} wordt het nummer. */
  dotLabel?: string;
  onIndexChange?: (index: number) => void;
}

/**
 * ScrollSnap — scrollend paneel dat per sectie vastklikt: één veeg is één sectie.
 * Elk kind is een sectie; de bolletjes tonen waar je bent.
 */
export const ScrollSnap = React.forwardRef<HTMLDivElement, ScrollSnapProps>(function ScrollSnap(
  { axis = "y", dots = true, dotLabel = "Sectie {n}", onIndexChange, className, children, ...rest },
  ref
) {
  const secties = React.Children.toArray(children);
  const baan = React.useRef<HTMLDivElement>(null);
  const [actief, setActief] = React.useState(0);
  const melden = React.useRef(onIndexChange);
  melden.current = onIndexChange;

  React.useEffect(() => {
    const el = baan.current;
    if (!el) return;
    let frame = 0;
    const meet = () => {
      frame = 0;
      const maat = axis === "y" ? el.clientHeight : el.clientWidth;
      const pos = axis === "y" ? el.scrollTop : el.scrollLeft;
      const i = maat ? Math.round(pos / maat) : 0;
      setActief((oud) => {
        if (oud !== i) melden.current?.(i);
        return i;
      });
    };
    const plan = () => {
      if (!frame) frame = requestAnimationFrame(meet);
    };
    el.addEventListener("scroll", plan, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("scroll", plan);
    };
  }, [axis]);

  const ga = (i: number) => {
    const el = baan.current;
    if (!el) return;
    const maat = axis === "y" ? el.clientHeight : el.clientWidth;
    el.scrollTo({ [axis === "y" ? "top" : "left"]: i * maat, behavior: "smooth" });
    setActief(i);
    melden.current?.(i);
  };

  return (
    <div ref={ref} className={cn("lui-snap", className)} data-axis={axis} {...rest}>
      <div ref={baan} className="lui-snap-track" tabIndex={0}>
        {secties.map((sectie, i) => (
          <div key={i} className="lui-snap-section" data-active={i === actief ? "" : undefined}>
            {sectie}
          </div>
        ))}
      </div>
      {dots && secties.length > 1 && (
        <div className="lui-snap-dots">
          {secties.map((_, i) => (
            <button
              key={i}
              type="button"
              className="lui-snap-dot"
              aria-label={dotLabel.replace("{n}", String(i + 1))}
              aria-current={i === actief ? "true" : undefined}
              onClick={() => ga(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
});
