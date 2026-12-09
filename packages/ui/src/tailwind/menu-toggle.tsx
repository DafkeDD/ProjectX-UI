"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-burger [--lui-burger-w:22px] [--lui-burger-gap:6px] [--lui-burger-dik:2.5px] inline-grid place-items-center w-[40px] h-[40px] p-0 border-0 rounded-md bg-transparent text-accent cursor-pointer [transition:background_var(--dur-fast)] data-[size=sm]:[--lui-burger-w:18px] data-[size=sm]:[--lui-burger-gap:5px] data-[size=sm]:[--lui-burger-dik:2px] data-[size=sm]:w-[32px] data-[size=sm]:h-[32px] data-[size=lg]:[--lui-burger-w:28px] data-[size=lg]:[--lui-burger-gap:8px] data-[size=lg]:[--lui-burger-dik:3px] data-[size=lg]:w-[48px] data-[size=lg]:h-[48px] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring [&[data-state='open']:is([data-variant='cross'],_[data-variant='spin'])]:[&_i:nth-child(1)]:[transform:translateY(var(--lui-burger-gap))_rotate(45deg)] [&[data-state='open']:is([data-variant='cross'],_[data-variant='spin'])]:[&_i:nth-child(2)]:opacity-[0] [&[data-state='open']:is([data-variant='cross'],_[data-variant='spin'])]:[&_i:nth-child(2)]:[transform:scaleX(0)] [&[data-state='open']:is([data-variant='cross'],_[data-variant='spin'])]:[&_i:nth-child(3)]:[transform:translateY(calc(var(--lui-burger-gap)_*_-1))_rotate(-45deg)] data-[variant=arrow]:[&_i]:[transform-origin:calc(var(--lui-burger-dik)_/_2)_50%] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(1)]:top-[var(--lui-burger-gap)] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(1)]:w-[55%] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(1)]:[transform:rotate(-42deg)] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(3)]:top-[var(--lui-burger-gap)] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(3)]:w-[55%] [&[data-variant='arrow'][data-state='open']]:[&_i:nth-child(3)]:[transform:rotate(42deg)] data-[variant=squeeze]:[&_i]:[transition:top_.2s_var(--ease)_.2s,_transform_.2s_var(--ease-pop)_0s,_opacity_0s_.2s] [&[data-variant='squeeze'][data-state='open']]:[&_i]:top-[var(--lui-burger-gap)] [&[data-variant='squeeze'][data-state='open']]:[&_i]:[transition:top_.2s_var(--ease)_0s,_transform_.25s_var(--ease-pop)_.2s,_opacity_0s_.2s] [&[data-variant='squeeze'][data-state='open']]:[&_i:nth-child(1)]:[transform:rotate(45deg)] [&[data-variant='squeeze'][data-state='open']]:[&_i:nth-child(2)]:opacity-[0] [&[data-variant='squeeze'][data-state='open']]:[&_i:nth-child(3)]:[transform:rotate(-45deg)] [&[data-variant='minus'][data-state='open']]:[&_i]:top-[var(--lui-burger-gap)] [&[data-variant='minus'][data-state='open']]:[&_i:nth-child(1)]:opacity-[0] [&[data-variant='minus'][data-state='open']]:[&_i:nth-child(3)]:opacity-[0] data-[variant=stagger]:[&_i:nth-child(2)]:w-[75%] data-[variant=stagger]:[&_i:nth-child(3)]:w-[50%] data-[variant=stagger]:[&_i:nth-child(2)]:[transition-delay:40ms] data-[variant=stagger]:[&_i:nth-child(3)]:[transition-delay:80ms] [&[data-variant='stagger'][data-state='open']]:[&_i]:w-full [&[data-variant='stagger'][data-state='open']]:[&_i:nth-child(1)]:[transform:translateY(var(--lui-burger-gap))_rotate(45deg)] [&[data-variant='stagger'][data-state='open']]:[&_i:nth-child(2)]:[transform:translateX(60%)] [&[data-variant='stagger'][data-state='open']]:[&_i:nth-child(2)]:opacity-[0] [&[data-variant='stagger'][data-state='open']]:[&_i:nth-child(3)]:[transform:translateY(calc(var(--lui-burger-gap)_*_-1))_rotate(-45deg)]", className)}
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
      <span className="relative block w-[var(--lui-burger-w)] h-[calc(var(--lui-burger-gap)_*_2_+_var(--lui-burger-dik))] [transition:transform_.4s_var(--ease-pop)] [&_i]:absolute [&_i]:left-0 [&_i]:w-full [&_i]:h-[var(--lui-burger-dik)] [&_i]:rounded-[99px] [&_i]:bg-current [&_i]:[transition:transform_.35s_var(--ease-pop),_opacity_var(--dur-fast)_var(--ease),_width_.3s_var(--ease),_top_.3s_var(--ease)] [&_i:nth-child(1)]:top-0 [&_i:nth-child(2)]:top-[var(--lui-burger-gap)] [&_i:nth-child(3)]:top-[calc(var(--lui-burger-gap)_*_2)] [.ui-burger[data-variant='spin'][data-state='open']_&]:[transform:rotate(180deg)] motion-reduce:[transition:none]! motion-reduce:[&_i]:[transition:none]!" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
});
