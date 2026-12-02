import * as React from "react";
import { cn } from "./tw";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: number | string;
  height?: number | string;
  /** Ronde variant, bv. voor avatar-placeholders. */
  circle?: boolean;
  /** Aantal regels; handig voor tekstblokken. */
  lines?: number;
}

const BAR =
  "flex-none rounded-xs bg-[linear-gradient(90deg,var(--surface-3)_25%,var(--surface-hover)_50%,var(--surface-3)_75%)] bg-[length:200%_100%] animate-shimmer";

/** Skeleton — laadplaceholder met shimmer. (Tailwind-versie) */
export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { width, height = 14, circle, lines, className, style, ...rest },
  ref
) {
  if (lines && lines > 1) {
    return (
      <div ref={ref} data-slot="skeleton" className={cn("flex w-full flex-col gap-[9px]", className)} {...rest}>
        {Array.from({ length: lines }).map((_, index) => (
          <div key={index} className={BAR} style={{ height, width: index === lines - 1 ? "62%" : "100%" }} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-slot="skeleton"
      className={cn(BAR, circle && "rounded-full", className)}
      style={{ width: width ?? "100%", height, ...style }}
      aria-hidden="true"
      {...rest}
    />
  );
});
