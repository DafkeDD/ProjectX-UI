"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Gekozen staat, bv. een actief filter. */
  selected?: boolean;
  icon?: React.ReactNode;
  /** Toont een kruisje; wordt aangeroepen bij klikken erop. */
  onRemove?: () => void;
  size?: "sm" | "md";
  /** Telling rechts in de chip. */
  count?: React.ReactNode;
}

/** Chip — klikbaar filterlabel; met `onRemove` wordt het een verwijderbare tag. (Tailwind-versie) */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { selected, icon, onRemove, size = "md", count, className, children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      data-selected={selected ? "" : undefined}
      data-slot="chip"
      className={cn(
        "group/chip inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface",
        "h-[calc(30px*var(--density))] px-3 text-[12.5px] font-semibold text-text-2",
        "transition-[background,color,border-color] duration-[var(--dur-fast)]",
        "can-hover:border-border-strong can-hover:bg-surface-hover can-hover:text-text",
        "focus-visible:shadow-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        "data-[selected]:border-accent-border data-[selected]:bg-accent-tint data-[selected]:text-accent-active",
        size === "sm" && "h-[25px] px-[9px] text-[11.5px]",
        className
      )}
      {...rest}
    >
      {icon && <span className="inline-flex [&_svg]:size-3.5">{icon}</span>}
      {children}
      {count != null && (
        <span
          className={cn(
            "inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-surface-3 px-[5px] text-[10.5px] font-bold text-text-3",
            "group-data-[selected]/chip:bg-accent-border group-data-[selected]/chip:text-accent-active"
          )}
        >
          {count}
        </span>
      )}
      {onRemove && (
        <span
          role="button"
          tabIndex={-1}
          aria-label="Verwijderen"
          className="-mr-1 inline-grid size-4 place-items-center rounded-full text-text-3 hover:bg-surface-3 hover:text-text"
          onClick={(event) => {
            event.stopPropagation();
            onRemove();
          }}
        >
          <Icon name="x" size={12} strokeWidth={2.5} />
        </span>
      )}
    </button>
  );
});

export interface ChipGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Laat de chips op één regel scrollen in plaats van afbreken. */
  scrollable?: boolean;
}

/** ChipGroup — rij chips, bv. een filterbalk boven een lijst. (Tailwind-versie) */
export const ChipGroup = React.forwardRef<HTMLDivElement, ChipGroupProps>(function ChipGroup(
  { scrollable, className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-w-0 flex-wrap gap-[7px]",
        scrollable && "flex-nowrap overflow-x-auto pb-0.5",
        className
      )}
      {...rest}
    />
  );
});
