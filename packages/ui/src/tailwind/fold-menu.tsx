"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";
import { Icon } from "../icons/icon";

export interface FoldMenuItem {
  value: string;
  label: React.ReactNode;
  /** Kleur van het bolletje, bv. "var(--violet)". */
  color?: string;
  /** Rechts in de rij, bv. een telling. */
  meta?: React.ReactNode;
}

export interface FoldMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  label: React.ReactNode;
  items: FoldMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Gekozen rij; die krijgt aria-current. */
  value?: string;
  onSelect?: (value: string) => void;
}

/**
 * FoldMenu — knop die openvouwt naar een lijst; de rijen klappen één voor één
 * naar beneden open, als gevouwen papier.
 */
export const FoldMenu = React.forwardRef<HTMLDivElement, FoldMenuProps>(function FoldMenu(
  { label, items, open, defaultOpen = false, onOpenChange, value, onSelect, className, style, ...rest },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const id = React.useId();
  return (
    <div ref={ref} className={cn("ui-fold w-full max-w-[280px] [perspective:700px]", className)} data-state={isOpen ? "open" : "closed"} style={{ ...style, ["--lui-fold-n" as string]: items.length }} {...rest}>
      <button
        type="button"
        className="flex items-center justify-between gap-[8px] w-full h-[40px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text text-sm font-[650] cursor-pointer [transition:border-color_var(--dur)_var(--ease),_border-radius_var(--dur)_var(--ease)] hover:border-border-strong focus-visible:outline-none focus-visible:shadow-ring [&_svg]:text-text-3 [&_svg]:[transition:transform_var(--dur-slow)_var(--ease-out)] [.ui-fold[data-state='open']_&]:border-accent [.ui-fold[data-state='open']_&]:[border-end-start-radius:0] [.ui-fold[data-state='open']_&]:[border-end-end-radius:0] [.ui-fold[data-state='open']_&]:[&_svg]:[transform:rotate(180deg)] [.ui-fold[data-state='open']_&]:[&_svg]:text-accent motion-reduce:[&_svg]:[transition:none]"
        aria-expanded={isOpen}
        aria-controls={`${id}-lijst`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{label}</span>
        <Icon name="chevronDown" size={16} />
      </button>
      <div className="[&[hidden]]:hidden" id={`${id}-lijst`} hidden={!isOpen}>
        <ul className="list-none m-0 p-0 [transform-style:preserve-3d]">
          {items.map((item, i) => (
            <li key={item.value} className="[transform-origin:top_center] border border-solid border-border border-t-0 bg-surface [animation:lui-fold-open_.42s_var(--ease-out)_both] [animation-delay:calc(var(--lui-fold-i)_*_70ms)] last:[border-end-start-radius:var(--r-md)] last:[border-end-end-radius:var(--r-md)] motion-reduce:[animation:none]" style={{ ["--lui-fold-i" as string]: i }}>
              <button
                type="button"
                className="flex items-center gap-[10px] w-full py-[9px] px-[12px] border-0 bg-transparent text-text-2 text-[13.5px] text-left cursor-pointer hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-[inset_var(--ring)] [&[aria-current]]:text-text [&[aria-current]]:font-[650]"
                aria-current={value === item.value ? "true" : undefined}
                onClick={() => onSelect?.(item.value)}
              >
                <span className="w-[8px] h-[8px] rounded-[3px] bg-accent flex-none" style={item.color ? { background: item.color } : undefined} aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.meta !== undefined && <span className="text-[12px] text-text-3 tabular-nums">{item.meta}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});
