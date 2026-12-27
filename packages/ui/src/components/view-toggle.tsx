"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export type ViewToggleValue = "grid" | "list";

export interface ViewToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange"> {
  value?: ViewToggleValue;
  defaultValue?: ViewToggleValue;
  onValueChange?: (value: ViewToggleValue) => void;
  /** Labels voor schermlezers: [naar raster, naar lijst]. */
  labels?: [string, string];
}

/**
 * ViewToggle — één knop die wisselt tussen raster- en lijstweergave. De vier blokjes van het
 * rastericoon schuiven ineen tot de streepjes van een lijst.
 */
export const ViewToggle = React.forwardRef<HTMLButtonElement, ViewToggleProps>(function ViewToggle(
  { value, defaultValue = "grid", onValueChange, labels = ["Toon als raster", "Toon als lijst"], className, onClick, ...rest },
  ref
) {
  const [eigen, setEigen] = React.useState<ViewToggleValue>(defaultValue);
  const v = value ?? eigen;
  const volgende: ViewToggleValue = v === "grid" ? "list" : "grid";
  return (
    <button
      ref={ref}
      type="button"
      aria-label={volgende === "grid" ? labels[0] : labels[1]}
      className={cn("lui-viewtoggle", className)}
      data-view={v}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (value === undefined) setEigen(volgende);
        onValueChange?.(volgende);
      }}
      {...rest}
    >
      <span className="lui-viewtoggle-icon" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
    </button>
  );
});
