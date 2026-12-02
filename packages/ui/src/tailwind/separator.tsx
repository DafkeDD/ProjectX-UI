"use client";
import * as React from "react";
import { cn } from "./tw";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Optioneel label in het midden van de lijn. */
  label?: React.ReactNode;
}

/** Separator — dunne scheidingslijn, optioneel met label. (Tailwind-versie) */
export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(function Separator(
  { orientation = "horizontal", label, className, ...rest },
  ref
) {
  if (label) {
    return (
      <div ref={ref} data-slot="separator" className={cn("flex w-full items-center gap-3", className)} {...rest}>
        <span className="h-px flex-1 bg-border" />
        <span className="text-sm font-[550] whitespace-nowrap text-text-3">{label}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      data-slot="separator"
      className={cn(
        "flex-none border-none bg-border",
        orientation === "horizontal" ? "h-px w-full" : "min-h-[1em] w-px self-stretch",
        className
      )}
      {...rest}
    />
  );
});
