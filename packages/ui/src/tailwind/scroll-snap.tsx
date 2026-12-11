"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div ref={ref} className={cn("ui-snap relative flex h-full min-h-0 rounded-[inherit]", className)} data-axis={axis} {...rest}>
      <div ref={baan} className="flex-1 min-w-0 overflow-y-auto [overscroll-behavior:contain] [scroll-snap-type:y_mandatory] [scrollbar-width:none] rounded-[inherit] [&::-webkit-scrollbar]:hidden focus-visible:outline-none focus-visible:shadow-[inset_var(--ring)] [.ui-snap[data-axis='x']_&]:flex [.ui-snap[data-axis='x']_&]:overflow-x-auto [.ui-snap[data-axis='x']_&]:overflow-y-hidden [.ui-snap[data-axis='x']_&]:[scroll-snap-type:x_mandatory]" tabIndex={0}>
        {secties.map((sectie, i) => (
          <div key={i} className="h-full [scroll-snap-align:start] [scroll-snap-stop:always] [.ui-snap[data-axis='x']_&]:[flex:0_0_100%] [&>*]:[transition:opacity_var(--dur-slow)_var(--ease),_transform_var(--dur-slow)_var(--ease-out)] [&:not([data-active])]:[&>*]:opacity-[.45] [&:not([data-active])]:[&>*]:[transform:scale(.96)] motion-reduce:[&>*]:[transition:none]" data-active={i === actief ? "" : undefined}>
            {sectie}
          </div>
        ))}
      </div>
      {dots && secties.length > 1 && (
        <div className="absolute right-[8px] top-[50%] grid gap-[6px] [transform:translateY(-50%)] [.ui-snap[data-axis='x']_&]:top-auto [.ui-snap[data-axis='x']_&]:right-auto [.ui-snap[data-axis='x']_&]:bottom-[8px] [.ui-snap[data-axis='x']_&]:left-[50%] [.ui-snap[data-axis='x']_&]:flex [.ui-snap[data-axis='x']_&]:[transform:translateX(-50%)]">
          {secties.map((_, i) => (
            <button
              key={i}
              type="button"
              className="w-[6px] h-[6px] p-0 border-0 rounded-full bg-border-strong cursor-pointer [transition:height_var(--dur)_var(--ease-out),_width_var(--dur)_var(--ease-out),_background_var(--dur)] [&[aria-current]]:h-[16px] [&[aria-current]]:bg-accent [.ui-snap[data-axis='x']_&]:[&[aria-current]]:h-[6px] [.ui-snap[data-axis='x']_&]:[&[aria-current]]:w-[16px] focus-visible:outline-none focus-visible:shadow-ring motion-reduce:[transition:none]"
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
