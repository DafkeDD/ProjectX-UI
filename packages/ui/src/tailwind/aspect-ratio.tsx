"use client";
import * as React from "react";
import { cn } from "./tw";

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Breedte gedeeld door hoogte. 16 / 9 is breed, 1 is vierkant. */
  ratio?: number;
}

/**
 * AspectRatio — houdt een vaste verhouding aan, zodat een afbeelding of kaart
 * niet verspringt terwijl ze laadt.
 */
export const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(
  { ratio = 16 / 9, className, style, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("relative w-full overflow-hidden [&>img]:w-full [&>img]:h-full [&>img]:object-cover [&>img]:block [&>img]:border-0 [&>video]:w-full [&>video]:h-full [&>video]:object-cover [&>video]:block [&>video]:border-0 [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:object-cover [&>iframe]:block [&>iframe]:border-0", className)}
      style={{ aspectRatio: String(ratio), ...style }}
      {...rest}
    />
  );
});
