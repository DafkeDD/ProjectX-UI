"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div ref={ref} className={cn("lui-fold", className)} data-state={isOpen ? "open" : "closed"} style={{ ...style, ["--lui-fold-n" as string]: items.length }} {...rest}>
      <button
        type="button"
        className="lui-fold-trigger"
        aria-expanded={isOpen}
        aria-controls={`${id}-lijst`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{label}</span>
        <Icon name="chevronDown" size={16} />
      </button>
      <div className="lui-fold-panel" id={`${id}-lijst`} hidden={!isOpen}>
        <ul className="lui-fold-list">
          {items.map((item, i) => (
            <li key={item.value} className="lui-fold-row" style={{ ["--lui-fold-i" as string]: i }}>
              <button
                type="button"
                className="lui-fold-item"
                aria-current={value === item.value ? "true" : undefined}
                onClick={() => onSelect?.(item.value)}
              >
                <span className="lui-fold-dot" style={item.color ? { background: item.color } : undefined} aria-hidden="true" />
                <span className="lui-fold-label">{item.label}</span>
                {item.meta !== undefined && <span className="lui-fold-meta">{item.meta}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});
