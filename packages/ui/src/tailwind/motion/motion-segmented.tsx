"use client";
import * as React from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { useControllableState } from "../../lib/hooks";
import type { SegmentedProps } from "../segmented";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SEGMENTED: Record<string, string> = {
  "block": "ui-segmented-block flex w-full",
  "item": "[.ui-segmented-block_&]:flex-1 inline-flex items-center justify-center gap-[7px] h-[calc(30px_*_var(--density))] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs [.ui-segmented-sm_&]:h-[26px] [.ui-segmented-sm_&]:py-0 [.ui-segmented-sm_&]:px-[10px] [.ui-segmented-sm_&]:text-[12.5px] [.ui-motion-segmented_&]:relative [.ui-motion-segmented_&]:data-[state=active]:bg-transparent [.ui-motion-segmented_&]:data-[state=active]:shadow-none [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:relative [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:z-[1]",
  "icon": "inline-flex [&_svg]:w-[15px] [&_svg]:h-[15px]",
  "sm": "ui-segmented-sm",
};

const KLASSEN_SEGMENTED_2: Record<string, string> = {
  "block": "ui-segmented-block flex w-full",
  "item": "[.ui-segmented-block_&]:flex-1 inline-flex items-center justify-center gap-[7px] h-[calc(30px_*_var(--density))] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs [.ui-segmented-sm_&]:h-[26px] [.ui-segmented-sm_&]:py-0 [.ui-segmented-sm_&]:px-[10px] [.ui-segmented-sm_&]:text-[12.5px] [.ui-motion-segmented_&]:relative [.ui-motion-segmented_&]:data-[state=active]:bg-transparent [.ui-motion-segmented_&]:data-[state=active]:shadow-none [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:relative [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:z-[1]",
  "icon": "inline-flex [&_svg]:w-[15px] [&_svg]:h-[15px]",
  "sm": "ui-segmented-sm",
};

export interface MotionSegmentedProps extends SegmentedProps {
  /** Eigen id wanneer er meerdere schakelaars naast elkaar staan. */
  layoutId?: string;
}

/**
 * MotionSegmented — dezelfde API als Segmented, maar de actieve achtergrond
 * schuift mee naar de knop die je kiest in plaats van te verspringen.
 */
export const MotionSegmented = React.forwardRef<HTMLDivElement, MotionSegmentedProps>(function MotionSegmented(
  { options, value, defaultValue, onValueChange, size = "md", block, layoutId, className, ...rest },
  ref
) {
  const auto = React.useId();
  const id = layoutId ?? `${KLASSEN_SEGMENTED[String(auto)] ?? ""}`;
  const reduced = useReducedMotion();

  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue: defaultValue ?? options[0]?.value,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });

  return (
    <LayoutGroup id={id}>
      <div
        ref={ref}
        role="tablist"
        className={cn(
          "inline-flex bg-surface-3 rounded-sm p-[3px] gap-[2px]",
          `${KLASSEN_SEGMENTED_2[String(size)] ?? ""}`,
          block && "ui-segmented-block flex w-full",
          "ui-motion-segmented",
          className
        )}
        {...rest}
      >
        {options.map((option) => {
          const active = current === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={option.ariaLabel}
              disabled={option.disabled}
              data-state={active ? "active" : "inactive"}
              className="[.ui-segmented-block_&]:flex-1 inline-flex items-center justify-center gap-[7px] h-[calc(30px_*_var(--density))] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs [.ui-segmented-sm_&]:h-[26px] [.ui-segmented-sm_&]:py-0 [.ui-segmented-sm_&]:px-[10px] [.ui-segmented-sm_&]:text-[12.5px] [.ui-motion-segmented_&]:relative [.ui-motion-segmented_&]:data-[state=active]:bg-transparent [.ui-motion-segmented_&]:data-[state=active]:shadow-none [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:relative [.ui-motion-segmented_&]:[&>*:not(.ui-motion-segmented-indicator)]:z-[1]"
              onClick={() => setCurrent(option.value)}
            >
              {active && (
                <motion.span
                  layoutId=""
                  className="ui-motion-segmented-indicator absolute inset-0 z-[0] rounded-xs bg-surface shadow-xs"
                  transition={
                    reduced ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38, mass: 0.7 }
                  }
                />
              )}
              {option.icon && <span className="inline-flex [&_svg]:w-[15px] [&_svg]:h-[15px]">{option.icon}</span>}
              {option.label}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
});
