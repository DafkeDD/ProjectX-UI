"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState, useOutsideClick } from "../lib/hooks";
import { Icon, type IconName } from "../icons/icon";

export interface MorphPanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Tekst op de knop, bv. "Nieuw". */
  label: string;
  icon?: IconName;
  /** Titel bovenaan het paneel; standaard het label. */
  title?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
}

/**
 * MorphPanel — knop die zelf uitgroeit tot een paneel met keuzes. De inhoud
 * verschijnt pas als het paneel open is; Escape, een klik ernaast of het kruisje sluit het.
 */
export const MorphPanel = React.forwardRef<HTMLDivElement, MorphPanelProps>(function MorphPanel(
  { label, icon = "plus", title, open, defaultOpen = false, onOpenChange, closeLabel = "Sluiten", className, children, ...rest },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const eigen = React.useRef<HTMLDivElement | null>(null);
  const knop = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();
  useOutsideClick([eigen], () => setIsOpen(false), isOpen);

  React.useEffect(() => {
    if (isOpen) requestAnimationFrame(() => eigen.current?.querySelector<HTMLElement>("[data-morph-body] :is(button, a, input)")?.focus());
  }, [isOpen]);

  const sluit = () => {
    setIsOpen(false);
    requestAnimationFrame(() => knop.current?.focus());
  };

  // Escape sluit ook als de focus (nog) niet in het paneel staat.
  const sluitRef = React.useRef(sluit);
  sluitRef.current = sluit;
  React.useEffect(() => {
    if (!isOpen) return;
    const opToets = (e: KeyboardEvent) => {
      if (e.key === "Escape") sluitRef.current();
    };
    document.addEventListener("keydown", opToets);
    return () => document.removeEventListener("keydown", opToets);
  }, [isOpen]);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn("lui-morphp", className)}
      data-state={isOpen ? "open" : "closed"}
      {...rest}
    >
      {isOpen ? (
        <div className="lui-morphp-panel" role="dialog" aria-labelledby={`${id}-titel`}>
          <div className="lui-morphp-head">
            <p className="lui-morphp-title" id={`${id}-titel`}>
              {title ?? label}
            </p>
            <button type="button" className="lui-morphp-close" aria-label={closeLabel} onClick={sluit}>
              <Icon name="x" size={15} />
            </button>
          </div>
          <div className="lui-morphp-body" data-morph-body="">
            {children}
          </div>
        </div>
      ) : (
        <button ref={knop} type="button" className="lui-morphp-trigger" aria-expanded={false} aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
          <Icon name={icon} size={15} />
          {label}
        </button>
      )}
    </div>
  );
});
