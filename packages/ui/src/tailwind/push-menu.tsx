"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-push relative overflow-hidden isolate rounded-xl bg-[color:var(--sidebar-ink)] text-[color:var(--sidebar-ink-strong)]", className)}
      data-state={isOpen ? "open" : "closed"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isOpen) {
          e.stopPropagation();
          setIsOpen(false);
        }
      }}
      {...rest}
    >
      <nav ref={menuRef} className="absolute inset-[0_auto_0_0] z-[0] w-[min(62%,_260px)] py-[18px] px-[16px] flex flex-col gap-[4px] [&[hidden]]:flex [&[hidden]]:invisible [&_:is(a,_button):not(.ui-push-close)]:flex [&_:is(a,_button):not(.ui-push-close)]:items-center [&_:is(a,_button):not(.ui-push-close)]:gap-[10px] [&_:is(a,_button):not(.ui-push-close)]:py-[9px] [&_:is(a,_button):not(.ui-push-close)]:px-[10px] [&_:is(a,_button):not(.ui-push-close)]:border-0 [&_:is(a,_button):not(.ui-push-close)]:rounded-md [&_:is(a,_button):not(.ui-push-close)]:bg-transparent [&_:is(a,_button):not(.ui-push-close)]:text-[color:var(--sidebar-ink-text)] [&_:is(a,_button):not(.ui-push-close)]:text-[14px] [&_:is(a,_button):not(.ui-push-close)]:font-[550] [&_:is(a,_button):not(.ui-push-close)]:text-left [&_:is(a,_button):not(.ui-push-close)]:no-underline [&_:is(a,_button):not(.ui-push-close)]:cursor-pointer [&_:is(a,_button):not(.ui-push-close)]:opacity-[0] [&_:is(a,_button):not(.ui-push-close)]:[transform:translateX(-12px)] [&_:is(a,_button):not(.ui-push-close)]:[transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease-out),_background_var(--dur-fast)_var(--ease)] [&_:is(a,_button):not(.ui-push-close):hover]:bg-[color:var(--sidebar-ink-hover)] [&_:is(a,_button):not(.ui-push-close):hover]:text-[color:var(--sidebar-ink-strong)] [&_:is(a,_button):focus-visible]:outline-none [&_:is(a,_button):focus-visible]:shadow-ring [&_[aria-current='page']]:text-[color:var(--sidebar-ink-strong)]! [&_[aria-current='page']]:shadow-[inset_3px_0_0_var(--accent)] [.ui-push[data-state='open']_&]:[&_:is(a,_button)]:opacity-[1] [.ui-push[data-state='open']_&]:[&_:is(a,_button)]:[transform:none] [.ui-push[data-state='open']_&]:[&>:nth-child(3)]:[transition-delay:40ms] [.ui-push[data-state='open']_&]:[&>:nth-child(4)]:[transition-delay:80ms] [.ui-push[data-state='open']_&]:[&>:nth-child(5)]:[transition-delay:120ms] [.ui-push[data-state='open']_&]:[&>:nth-child(n+6)]:[transition-delay:160ms] motion-reduce:[&_:is(a,_button)]:[transition:none]" aria-label={label} hidden={!isOpen}>
        <button type="button" className="ui-push-close self-end grid place-items-center w-[30px] h-[30px] mb-[6px] border-0 rounded-full bg-[color:var(--sidebar-ink-hover)] text-[color:var(--sidebar-ink-strong)] cursor-pointer" aria-label={closeLabel} onClick={() => setIsOpen(false)}>
          <Icon name="x" size={16} />
        </button>
        {menu}
      </nav>
      <div
        ref={pagina}
        className="relative z-[1] min-h-full bg-bg text-text [transform-origin:left_center] [transition:transform_var(--dur-slow)_var(--ease-out),_border-radius_var(--dur-slow)_var(--ease-out),_box-shadow_var(--dur-slow)_var(--ease)] [.ui-push[data-state='open']_&]:[transform:translateX(min(58%,_240px))_scale(.84)] [.ui-push[data-state='open']_&]:rounded-xl [.ui-push[data-state='open']_&]:shadow-xl [.ui-push[data-state='open']_&]:cursor-pointer [.ui-push[data-state='open']_&]:overflow-hidden motion-reduce:[transition:none]"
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
