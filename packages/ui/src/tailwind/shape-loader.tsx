"use client";
import * as React from "react";
import { cn } from "./tw";

export interface ShapeLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Voor schermlezers, en zichtbaar onder de vorm als showLabel aan staat. */
  label?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * ShapeLoader — laadscherm waarin één vorm rustig verandert: rond, vierkant, ruit en terug.
 * Handig als opstartscherm met je eigen merkkleur. Met reduced motion pulseert hij alleen.
 */
export const ShapeLoader = React.forwardRef<HTMLDivElement, ShapeLoaderProps>(function ShapeLoader(
  { label = "Laden…", showLabel = true, size = "md", className, ...rest },
  ref
) {
  return (
    <div ref={ref} role="status" aria-live="polite" className={cn("[--lui-shape:44px] inline-grid [justify-items:center] gap-[14px] data-[size=sm]:[--lui-shape:28px] data-[size=sm]:gap-[10px] data-[size=lg]:[--lui-shape:64px] data-[size=lg]:gap-[18px]", className)} data-size={size} {...rest}>
      <span className="grid [justify-items:center] gap-[8px] h-[calc(var(--lui-shape)_*_1.6)] [align-content:end]" aria-hidden="true">
        <span className="w-[var(--lui-shape)] h-[var(--lui-shape)] bg-accent [animation:lui-shape-morph_2.4s_var(--ease)_infinite] motion-reduce:[animation:lui-shape-puls_1.6s_ease-in-out_infinite] motion-reduce:rounded-[30%]" />
        <span className="w-[var(--lui-shape)] h-[6px] rounded-full bg-surface-3 [animation:lui-shape-schaduw_2.4s_var(--ease)_infinite] motion-reduce:[animation:none]" />
      </span>
      <span className={showLabel ? "text-[13px] font-medium text-text-2" : "absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0"}>{label}</span>
    </div>
  );
});
