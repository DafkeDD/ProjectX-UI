"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("ui-viewtoggle inline-grid place-items-center w-[40px] h-[40px] rounded-md p-0 border border-solid border-border bg-surface text-text-2 cursor-pointer [transition:background_var(--dur),_color_var(--dur)] hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-ring", className)}
      data-view={v}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (value === undefined) setEigen(volgende);
        onValueChange?.(volgende);
      }}
      {...rest}
    >
      <span className="relative w-[18px] h-[18px] [&>i]:absolute [&>i]:left-0 [&>i]:top-0 [&>i]:w-[8px] [&>i]:h-[8px] [&>i]:rounded-[2px] [&>i]:bg-current [&>i]:[transition:transform_var(--dur)_var(--ease-out),_width_var(--dur)_var(--ease-out),_height_var(--dur)_var(--ease-out),_opacity_var(--dur)] [&>i:nth-child(2)]:[transform:translate(10px,_0)] [&>i:nth-child(3)]:[transform:translate(0,_10px)] [&>i:nth-child(4)]:[transform:translate(10px,_10px)] [.ui-viewtoggle[data-view='list']_&]:[&>i]:w-[18px] [.ui-viewtoggle[data-view='list']_&]:[&>i]:h-[3.5px] [.ui-viewtoggle[data-view='list']_&]:[&>i]:rounded-[2px] [.ui-viewtoggle[data-view='list']_&]:[&>i:nth-child(1)]:[transform:translate(0,_1px)] [.ui-viewtoggle[data-view='list']_&]:[&>i:nth-child(2)]:[transform:translate(0,_7px)] [.ui-viewtoggle[data-view='list']_&]:[&>i:nth-child(3)]:[transform:translate(0,_13px)] [.ui-viewtoggle[data-view='list']_&]:[&>i:nth-child(4)]:[transform:translate(0,_13px)] [.ui-viewtoggle[data-view='list']_&]:[&>i:nth-child(4)]:opacity-[0] motion-reduce:[&>i]:[transition:none]" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
    </button>
  );
});
