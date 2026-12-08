"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";

export type MenuToggleVariant = "cross" | "spin" | "arrow" | "squeeze" | "minus" | "stagger";

export interface MenuToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hoe de drie streepjes veranderen als het menu opengaat. */
  variant?: MenuToggleVariant;
  size?: "sm" | "md" | "lg";
  /** Naam voor schermlezers; open/dicht volgt uit aria-expanded. */
  label?: string;
}

/**
 * MenuToggle — hamburgerknop die in zes stijlen animeert naar een kruisje, pijl of streep.
 * Een gewone knop met aria-expanded; koppel aria-controls aan het menu dat hij opent.
 */
export const MenuToggle = React.forwardRef<HTMLButtonElement, MenuToggleProps>(function MenuToggle(
  { open, defaultOpen = false, onOpenChange, variant = "cross", size = "md", label = "Menu", className, onClick, ...rest },
  ref
) {
  const [isOpen, setOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  return (
    <button
      ref={ref}
      type="button"
      className={cn("lui-burger", className)}
      data-variant={variant}
      data-size={size}
      data-state={isOpen ? "open" : "closed"}
      aria-expanded={isOpen}
      aria-label={label}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(!isOpen);
      }}
      {...rest}
    >
      <span className="lui-burger-box" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
});
