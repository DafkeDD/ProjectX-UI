"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("inline-block overflow-hidden [vertical-align:top] [interpolate-size:allow-keywords] rounded-full bg-accent text-accent-fg [transition:border-radius_var(--dur-slow)_var(--ease-out),_background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_box-shadow_var(--dur)_var(--ease)] data-[state=open]:rounded-xl data-[state=open]:bg-surface data-[state=open]:text-text data-[state=open]:shadow-[0_0_0_1px_var(--border),_var(--sh-lg)] data-[state=open]:[animation:lui-morphp-groei_.38s_var(--ease-out)] motion-reduce:[animation:none]! motion-reduce:[transition:none]", className)}
      data-state={isOpen ? "open" : "closed"}
      {...rest}
    >
      {isOpen ? (
        <div className="w-[min(280px,_86vw)] p-[12px]" role="dialog" aria-labelledby={`${id}-titel`}>
          <div className="flex items-center justify-between gap-[8px] mb-[6px]">
            <p className="m-0 text-[14px] font-bold" id={`${id}-titel`}>
              {title ?? label}
            </p>
            <button type="button" className="grid place-items-center w-[28px] h-[28px] border-0 rounded-full bg-surface-2 text-text-2 cursor-pointer focus-visible:outline-none focus-visible:shadow-ring" aria-label={closeLabel} onClick={sluit}>
              <Icon name="x" size={15} />
            </button>
          </div>
          <div className="grid gap-[2px] [&>*]:[animation:lui-morphp-in_.3s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:50ms] [&>:nth-child(3)]:[animation-delay:100ms] [&>:nth-child(n+4)]:[animation-delay:150ms] [&>:is(button,_a)]:flex [&>:is(button,_a)]:items-center [&>:is(button,_a)]:gap-[10px] [&>:is(button,_a)]:py-[9px] [&>:is(button,_a)]:px-[10px] [&>:is(button,_a)]:border-0 [&>:is(button,_a)]:rounded-md [&>:is(button,_a)]:bg-transparent [&>:is(button,_a)]:text-text-2 [&>:is(button,_a)]:text-[13.5px] [&>:is(button,_a)]:text-left [&>:is(button,_a)]:no-underline [&>:is(button,_a)]:cursor-pointer [&>:is(button,_a):hover]:bg-surface-2 [&>:is(button,_a):hover]:text-text [&>:is(button,_a):focus-visible]:outline-none [&>:is(button,_a):focus-visible]:shadow-ring motion-reduce:[&>*]:[animation:none]! motion-reduce:[&>*]:[transition:none]" data-morph-body="">
            {children}
          </div>
        </div>
      ) : (
        <button ref={knop} type="button" className="inline-flex items-center gap-[6px] h-[36px] py-0 px-[16px] border-0 bg-transparent text-[color:inherit] text-sm font-[650] cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:shadow-ring" aria-expanded={false} aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
          <Icon name={icon} size={15} />
          {label}
        </button>
      )}
    </div>
  );
});
