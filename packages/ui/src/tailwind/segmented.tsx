"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SEGMENTED: Record<string, string> = {
  "block": "ui-segmented-block flex w-full",
  "item": "[.ui-segmented-block_&]:flex-1 inline-flex items-center justify-center gap-[7px] h-[calc(30px_*_var(--density))] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs [.ui-segmented-sm_&]:h-[26px] [.ui-segmented-sm_&]:py-0 [.ui-segmented-sm_&]:px-[10px] [.ui-segmented-sm_&]:text-[12.5px] [.ui-motion-segmented_&]:relative [.ui-motion-segmented_&]:data-[state=active]:bg-transparent [.ui-motion-segmented_&]:data-[state=active]:shadow-none [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:relative [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:z-[1]",
  "icon": "inline-flex [&_svg]:w-[15px] [&_svg]:h-[15px]",
  "sm": "ui-segmented-sm",
};

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Toegankelijk label wanneer er alleen een icoon staat. */
  ariaLabel?: string;
}

export interface SegmentedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Vult de beschikbare breedte. */
  block?: boolean;
}

/** Segmented — compacte keuzeschakelaar (view-switch, filter). */
export const Segmented = React.forwardRef<HTMLDivElement, SegmentedProps>(function Segmented(
  { options, value, defaultValue, onValueChange, size = "md", block, className, ...rest },
  ref
) {
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? options[0]?.value,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });

  return (
    <div
      ref={ref}
      role="tablist"
      className={cn("inline-flex bg-surface-3 rounded-sm p-[3px] gap-[2px]", `${KLASSEN_SEGMENTED[String(size)] ?? ""}`, block && "ui-segmented-block flex w-full", className)}
      {...rest}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={current === option.value}
          aria-label={option.ariaLabel}
          disabled={option.disabled}
          data-state={current === option.value ? "active" : "inactive"}
          className="[.ui-segmented-block_&]:flex-1 inline-flex items-center justify-center gap-[7px] h-[calc(30px_*_var(--density))] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs [.ui-segmented-sm_&]:h-[26px] [.ui-segmented-sm_&]:py-0 [.ui-segmented-sm_&]:px-[10px] [.ui-segmented-sm_&]:text-[12.5px] [.ui-motion-segmented_&]:relative [.ui-motion-segmented_&]:data-[state=active]:bg-transparent [.ui-motion-segmented_&]:data-[state=active]:shadow-none [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:relative [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:z-[1]"
          onClick={() => setCurrent(option.value)}
        >
          {option.icon && <span className="inline-flex [&_svg]:w-[15px] [&_svg]:h-[15px]">{option.icon}</span>}
          {option.label}
        </button>
      ))}
    </div>
  );
});
