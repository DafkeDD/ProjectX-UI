"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
    <div ref={ref} role="status" aria-live="polite" className={cn("lui-shapeloader", className)} data-size={size} {...rest}>
      <span className="lui-shapeloader-stage" aria-hidden="true">
        <span className="lui-shapeloader-shape" />
        <span className="lui-shapeloader-shadow" />
      </span>
      <span className={showLabel ? "lui-shapeloader-label" : "lui-sr-only"}>{label}</span>
    </div>
  );
});
