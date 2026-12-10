"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";
import { Icon } from "../icons/icon";

export interface PushMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Het menu dat achter de pagina verschijnt. */
  menu: React.ReactNode;
  /** Naam van het menu voor schermlezers. */
  label?: string;
  /** Tekst van de sluitknop in het menu. */
  closeLabel?: string;
}

/**
 * PushMenu — de pagina krimpt en schuift opzij, zodat het menu erachter zichtbaar wordt.
 * Open het met je eigen knop via open/onOpenChange; Escape of een klik op de pagina sluit het.
 */
export const PushMenu = React.forwardRef<HTMLDivElement, PushMenuProps>(function PushMenu(
  { open, defaultOpen = false, onOpenChange, menu, label = "Menu", closeLabel = "Menu sluiten", className, children, ...rest },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const pagina = React.useRef<HTMLDivElement>(null);
  const menuRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = pagina.current;
    if (!el) return;
    // Zolang het menu open is, is de pagina niet bereikbaar met het toetsenbord.
    if (isOpen) {
      el.setAttribute("inert", "");
      requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>("a, button")?.focus());
    } else el.removeAttribute("inert");
  }, [isOpen]);

  return (
    <div
      ref={ref}
      className={cn("lui-push", className)}
      data-state={isOpen ? "open" : "closed"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) {
          e.stopPropagation();
          setIsOpen(false);
        }
      }}
      {...rest}
    >
      <nav ref={menuRef} className="lui-push-menu" aria-label={label} hidden={!isOpen}>
        <button type="button" className="lui-push-close" aria-label={closeLabel} onClick={() => setIsOpen(false)}>
          <Icon name="x" size={16} />
        </button>
        {menu}
      </nav>
      <div
        ref={pagina}
        className="lui-push-page"
        onClick={(e) => {
          if (!isOpen) return;
          e.preventDefault();
          setIsOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
});
