"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";
import { useControllableState, useOutsideClick } from "../lib/hooks";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_FAB: Record<string, string> = {
  "rond": "w-[56px] p-0 justify-center [&.ui-fab-lg]:w-[64px] [&.ui-fab-lg]:p-0",
  "lg": "ui-fab-lg h-[64px] py-0 px-[24px] text-[15.5px]",
  "label": "whitespace-nowrap",
  "bottom-right": "fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] right-[22px]",
  "bottom-left": "ui-fab-bottom-left fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] left-[22px]",
};

const KLASSEN_FAB_2: Record<string, string> = {
  "rond": "w-[56px] p-0 justify-center [&.ui-fab-lg]:w-[64px] [&.ui-fab-lg]:p-0",
  "lg": "ui-fab-lg h-[64px] py-0 px-[24px] text-[15.5px]",
  "label": "whitespace-nowrap",
  "bottom-right": "fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] right-[22px]",
  "bottom-left": "ui-fab-bottom-left fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] left-[22px]",
};

const KLASSEN_FAB_3: Record<string, string> = {
  "rond": "w-[56px] p-0 justify-center [&.ui-fab-lg]:w-[64px] [&.ui-fab-lg]:p-0",
  "lg": "ui-fab-lg h-[64px] py-0 px-[24px] text-[15.5px]",
  "label": "whitespace-nowrap",
  "bottom-right": "fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] right-[22px]",
  "bottom-left": "ui-fab-bottom-left fixed z-[var(--z-sticky)] bottom-[calc(22px_+_env(safe-area-inset-bottom,_0px))] left-[22px]",
};

export interface FabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  /** Tekst naast het icoon; zonder tekst blijft het een ronde knop. */
  children?: React.ReactNode;
  size?: "md" | "lg";
  /** Vaste plek rechtsonder (standaard) of gewoon in de stroom. */
  position?: "bottom-right" | "bottom-left" | "static";
  asChild?: boolean;
}

/** Fab — zwevende hoofdactie, meestal rechtsonder op mobiel. */
export const Fab = React.forwardRef<HTMLButtonElement, FabProps>(function Fab(
  { icon, children, size = "md", position = "bottom-right", asChild, className, ...rest },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const slot = slotChildren(asChild, children);

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      className={cn(
        "inline-flex items-center gap-[10px] h-[56px] py-0 px-[20px] border-0 rounded-full bg-accent text-accent-fg text-[14.5px] font-[650] cursor-pointer shadow-lg [transition:transform_var(--dur-fast)_var(--ease),_box-shadow_var(--dur-fast)_var(--ease),_background_var(--dur-fast)_var(--ease)] hover:[background:var(--accent-hover,_var(--accent))] hover:[transform:translateY(-1px)] active:[transform:translateY(0)] focus-visible:outline-none focus-visible:shadow-[var(--sh-lg),_var(--ring)] disabled:opacity-[.5] disabled:cursor-not-allowed disabled:shadow-none [&_svg]:w-[20px] [&_svg]:h-[20px]",
        `${KLASSEN_FAB[String(size)] ?? ""}`,
        position !== "static" && `${KLASSEN_FAB_2[String(position)] ?? ""}`,
        !slot.inner && "w-[56px] p-0 justify-center [&.ui-fab-lg]:w-[64px] [&.ui-fab-lg]:p-0",
        className
      )}
      {...rest}
    >
      {slot.wrap(
        <>
          {icon ?? <Icon name="plus" size={size === "lg" ? 24 : 20} />}
          {slot.inner && <span className="whitespace-nowrap">{slot.inner}</span>}
        </>
      )}
    </Comp>
  );
});

/* ------------------------------------------------------------------ */
/* SpeedDial                                                           */
/* ------------------------------------------------------------------ */
export interface SpeedDialProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  position?: "bottom-right" | "bottom-left" | "static";
  /** Knop die het waaiertje opent. */
  trigger?: React.ReactNode;
  label?: string;
}

/**
 * SpeedDial — Fab die openklapt naar een paar snelle acties.
 * De acties zet je erin als <SpeedDialAction>.
 */
export const SpeedDial = React.forwardRef<HTMLDivElement, SpeedDialProps>(function SpeedDial(
  { open, defaultOpen = false, onOpenChange, position = "bottom-right", trigger, label = "Snelle acties", className, children, ...rest },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const eigen = React.useRef<HTMLDivElement | null>(null);

  useOutsideClick([eigen], () => setIsOpen(false), isOpen);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
      }}
      data-state={isOpen ? "open" : "closed"}
      className={cn("inline-flex flex-col items-end gap-[12px] [&.ui-fab-bottom-left]:items-start", position !== "static" && `${KLASSEN_FAB_3[String(position)] ?? ""}`, className)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
      {...rest}
    >
      <div className="flex flex-col [align-items:inherit] gap-[10px]" role="menu" aria-label={label} hidden={!isOpen}>
        {children}
      </div>
      {trigger ?? (
        <Fab
          position="static"
          aria-expanded={isOpen}
          aria-label={label}
          className=""
          icon={<Icon name={isOpen ? "x" : "plus"} size={20} />}
          onClick={() => setIsOpen(!isOpen)}
        />
      )}
    </div>
  );
});

export interface SpeedDialActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  /** Tekst links van de knop. */
  label: React.ReactNode;
}

export const SpeedDialAction = React.forwardRef<HTMLButtonElement, SpeedDialActionProps>(
  function SpeedDialAction({ icon, label, className, ...rest }, ref) {
    return (
      <button ref={ref} type="button" role="menuitem" className={cn("ui-speeddial-actie inline-flex items-center gap-[10px] p-0 border-0 bg-transparent cursor-pointer [animation:lui-speeddial-in_var(--dur)_var(--ease-out)_both] [&_svg]:w-[18px] [&_svg]:h-[18px] motion-reduce:[animation-duration:.01ms]", className)} {...rest}>
        <span className="py-[5px] px-[10px] rounded-sm bg-surface border border-solid border-border shadow-sm text-[12.5px] font-semibold text-text whitespace-nowrap">{label}</span>
        <span className="grid place-items-center w-[44px] h-[44px] flex-none rounded-full bg-surface border border-solid border-border shadow-md text-text [transition:background_var(--dur-fast)_var(--ease)] [.ui-speeddial-actie:hover_&]:bg-surface-2 [.ui-speeddial-actie:focus-visible_&]:shadow-ring">{icon}</span>
      </button>
    );
  }
);
