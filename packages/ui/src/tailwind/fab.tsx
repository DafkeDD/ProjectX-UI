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
  /**
   * "stack" zet de acties in een kolom boven de knop (standaard);
   * "radial" waaiert ze rondom de knop open, met het label als tooltip;
   * "row" laat ze als druppels uit de knop naar rechts schieten, met het label als tooltip.
   */
  layout?: "stack" | "radial" | "row";
  /** Radiaal: afstand van het midden tot de acties, in px. */
  radius?: number;
  /** Radiaal: hoek van de eerste actie in graden (0 = rechts, -90 = boven). */
  startAngle?: number;
  /** Radiaal: over hoeveel graden de acties verdeeld worden; 360 = de hele cirkel. */
  sweep?: number;
}

/**
 * SpeedDial — Fab die openklapt naar een paar snelle acties.
 * De acties zet je erin als <SpeedDialAction>.
 */
export const SpeedDial = React.forwardRef<HTMLDivElement, SpeedDialProps>(function SpeedDial(
  {
    open, defaultOpen = false, onOpenChange, position = "bottom-right", trigger, label = "Snelle acties",
    layout = "stack", radius = 92, startAngle = -90, sweep = 360, className, style, children, ...rest
  },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const eigen = React.useRef<HTMLDivElement | null>(null);

  useOutsideClick([eigen], () => setIsOpen(false), isOpen);

  // Radiaal: elke actie krijgt haar hoek mee als CSS-variabele.
  const acties =
    layout === "radial"
      ? (() => {
          const lijst = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<{ style?: React.CSSProperties }>[];
          const n = lijst.length;
          const stap = n <= 1 ? 0 : sweep >= 360 ? 360 / n : sweep / (n - 1);
          return lijst.map((kind, i) =>
            React.cloneElement(kind, {
              style: { ...kind.props.style, ["--lui-sd-a" as string]: `${startAngle + i * stap}deg`, ["--lui-sd-i" as string]: i },
            })
          );
        })()
      : layout === "row"
        ? (React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<{ style?: React.CSSProperties }>[]).map((kind, i) =>
            React.cloneElement(kind, { style: { ...kind.props.style, ["--lui-sd-i" as string]: i } })
          )
        : children;

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
      }}
      data-state={isOpen ? "open" : "closed"}
      data-layout={layout}
      className={cn("ui-speeddial inline-flex flex-col items-end gap-[12px] [&.ui-fab-bottom-left]:items-start data-[layout=radial]:relative data-[layout=radial]:inline-grid data-[layout=radial]:place-items-center data-[layout=row]:flex-row-reverse data-[layout=row]:items-center data-[layout=row]:gap-[10px]", position !== "static" && `${KLASSEN_FAB_3[String(position)] ?? ""}`, className)}
      style={layout === "radial" ? { ...style, ["--lui-sd-r" as string]: `${radius}px` } : style}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
      {...rest}
    >
      <div className="flex flex-col [align-items:inherit] gap-[10px] [.ui-speeddial[data-layout='radial']_&]:absolute [.ui-speeddial[data-layout='radial']_&]:inset-0 [.ui-speeddial[data-layout='radial']_&]:block [.ui-speeddial[data-layout='radial']_&]:pointer-events-none [.ui-speeddial[data-layout='row']_&]:flex-row [.ui-speeddial[data-layout='row']_&]:items-center [.ui-speeddial[data-layout='row']_&]:gap-[8px]" role="menu" aria-label={label} hidden={!isOpen}>
        {acties}
      </div>
      {trigger ?? (
        <Fab
          position="static"
          aria-expanded={isOpen}
          aria-label={label}
          className="[.ui-speeddial[data-layout='radial']_&]:relative [.ui-speeddial[data-layout='radial']_&]:z-[1] [.ui-speeddial[data-layout='radial']_&]:[&_svg]:[transition:transform_var(--dur-slow)_var(--ease-pop)] [.ui-speeddial[data-layout='radial'][data-state='open']_&]:bg-text [.ui-speeddial[data-layout='radial'][data-state='open']_&]:text-bg [.ui-speeddial[data-layout='row']_&]:[&_svg]:[transition:transform_var(--dur-slow)_var(--ease-pop)] [.ui-speeddial[data-layout='row'][data-state='open']_&]:[&_svg]:[transform:rotate(90deg)]"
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
      <button ref={ref} type="button" role="menuitem" className={cn("ui-speeddial-actie inline-flex items-center gap-[10px] p-0 border-0 bg-transparent cursor-pointer [animation:lui-speeddial-in_var(--dur)_var(--ease-out)_both] [&_svg]:w-[18px] [&_svg]:h-[18px] [.ui-speeddial[data-layout='radial']_&]:absolute [.ui-speeddial[data-layout='radial']_&]:left-[50%] [.ui-speeddial[data-layout='radial']_&]:top-[50%] [.ui-speeddial[data-layout='radial']_&]:w-[46px] [.ui-speeddial[data-layout='radial']_&]:h-[46px] [.ui-speeddial[data-layout='radial']_&]:m-[-23px_0_0_-23px] [.ui-speeddial[data-layout='radial']_&]:pointer-events-auto [.ui-speeddial[data-layout='radial']_&]:[transform:rotate(var(--lui-sd-a))_translateX(var(--lui-sd-r))_rotate(calc(-1_*_var(--lui-sd-a)))] [.ui-speeddial[data-layout='radial']_&]:[animation:lui-speeddial-rond_var(--dur-slow)_var(--ease-pop)_both] [.ui-speeddial[data-layout='radial']_&]:[animation-delay:calc(var(--lui-sd-i,_0)_*_30ms)] [.ui-speeddial[data-layout='row']_&]:relative [.ui-speeddial[data-layout='row']_&]:[animation:lui-speeddial-druppel_var(--dur-slow)_var(--ease-pop)_both] [.ui-speeddial[data-layout='row']_&]:[animation-delay:calc(var(--lui-sd-i,_0)_*_45ms)] motion-reduce:[animation-duration:.01ms] motion-reduce:[animation-delay:0s] motion-reduce:[.ui-speeddial[data-layout='radial']_&]:[animation-duration:.01ms] motion-reduce:[.ui-speeddial[data-layout='radial']_&]:[animation-delay:0s] motion-reduce:[.ui-speeddial[data-layout='row']_&]:[animation-duration:.01ms] motion-reduce:[.ui-speeddial[data-layout='row']_&]:[animation-delay:0s]", className)} {...rest}>
        <span className="py-[5px] px-[10px] rounded-sm bg-surface border border-solid border-border shadow-sm text-[12.5px] font-semibold text-text whitespace-nowrap [.ui-speeddial[data-layout='radial']_&]:absolute [.ui-speeddial[data-layout='radial']_&]:left-[50%] [.ui-speeddial[data-layout='radial']_&]:top-[calc(100%_+_6px)] [.ui-speeddial[data-layout='radial']_&]:[translate:-50%_0] [.ui-speeddial[data-layout='radial']_&]:py-[3px] [.ui-speeddial[data-layout='radial']_&]:px-[8px] [.ui-speeddial[data-layout='radial']_&]:text-[11.5px] [.ui-speeddial[data-layout='radial']_&]:opacity-[0] [.ui-speeddial[data-layout='radial']_&]:pointer-events-none [.ui-speeddial[data-layout='radial']_&]:[transition:opacity_var(--dur-fast)_var(--ease)] [.ui-speeddial[data-layout='radial']_.ui-speeddial-actie:hover_&]:opacity-[1] [.ui-speeddial[data-layout='radial']_.ui-speeddial-actie:hover_&]:z-[2] [.ui-speeddial[data-layout='radial']_.ui-speeddial-actie:focus-visible_&]:opacity-[1] [.ui-speeddial[data-layout='radial']_.ui-speeddial-actie:focus-visible_&]:z-[2] [.ui-speeddial[data-layout='row']_&]:absolute [.ui-speeddial[data-layout='row']_&]:left-[50%] [.ui-speeddial[data-layout='row']_&]:top-[calc(100%_+_6px)] [.ui-speeddial[data-layout='row']_&]:[translate:-50%_0] [.ui-speeddial[data-layout='row']_&]:py-[3px] [.ui-speeddial[data-layout='row']_&]:px-[8px] [.ui-speeddial[data-layout='row']_&]:text-[11.5px] [.ui-speeddial[data-layout='row']_&]:opacity-[0] [.ui-speeddial[data-layout='row']_&]:pointer-events-none [.ui-speeddial[data-layout='row']_&]:[transition:opacity_var(--dur-fast)_var(--ease)] [.ui-speeddial[data-layout='row']_.ui-speeddial-actie:is(:hover,_:focus-visible)_&]:opacity-[1] [.ui-speeddial[data-layout='row']_.ui-speeddial-actie:is(:hover,_:focus-visible)_&]:z-[2]">{label}</span>
        <span className="grid place-items-center w-[44px] h-[44px] flex-none rounded-full bg-surface border border-solid border-border shadow-md text-text [transition:background_var(--dur-fast)_var(--ease)] [.ui-speeddial-actie:hover_&]:bg-surface-2 [.ui-speeddial-actie:focus-visible_&]:shadow-ring [.ui-speeddial[data-layout='radial']_&]:w-[46px] [.ui-speeddial[data-layout='radial']_&]:h-[46px] [.ui-speeddial[data-layout='row']_&]:w-[40px] [.ui-speeddial[data-layout='row']_&]:h-[40px] [.ui-speeddial[data-layout='row']_&]:bg-[color:var(--accent-soft)] [.ui-speeddial[data-layout='row']_&]:text-[color:var(--accent-text)] [.ui-speeddial[data-layout='row']_&]:border-transparent [.ui-speeddial[data-layout='row']_&]:shadow-none [.ui-speeddial[data-layout='row']_.ui-speeddial-actie:hover_&]:bg-accent [.ui-speeddial[data-layout='row']_.ui-speeddial-actie:hover_&]:text-accent-fg">{icon}</span>
      </button>
    );
  }
);
