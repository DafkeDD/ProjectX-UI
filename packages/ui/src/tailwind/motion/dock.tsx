"use client";
import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "../tw";

interface DockContextValue {
  muisX: ReturnType<typeof useMotionValue<number>>;
  grootte: number;
  vergroting: number;
  afstand: number;
  vertical: boolean;
}

const DockContext = React.createContext<DockContextValue | null>(null);

export interface DockProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"> {
  /** Rustige grootte van een icoon in pixels. */
  size?: number;
  /** Grootte onder de muis. */
  magnification?: number;
  /** Binnen hoeveel pixels de vergroting begint. */
  distance?: number;
  vertical?: boolean;
}

/**
 * Dock — rij iconen die opzwelt onder de muis, zoals de dock van macOS.
 * De afstand tot de muis stuurt de grootte via een spring per item.
 */
export const Dock = React.forwardRef<HTMLDivElement, DockProps>(function Dock(
  { size = 42, magnification = 68, distance = 130, vertical, className, children, ...rest },
  ref
) {
  const muisX = useMotionValue(Number.POSITIVE_INFINITY);

  return (
    <DockContext.Provider value={{ muisX, grootte: size, vergroting: magnification, afstand: distance, vertical: Boolean(vertical) }}>
      <motion.div
        ref={ref}
        className={cn("[--lui-dock-size:42px] flex items-end gap-[8px] py-[8px] px-[10px] border border-solid border-border rounded-lg bg-surface-2 shadow-md w-[max-content]", vertical && "ui-dock-vertical flex-col items-start", className)}
        style={{ ["--lui-dock-size" as string]: `${size}px` }}
        onMouseMove={(event) => muisX.set(vertical ? event.clientY : event.clientX)}
        onMouseLeave={() => muisX.set(Number.POSITIVE_INFINITY)}
        {...rest}
      >
        {children}
      </motion.div>
    </DockContext.Provider>
  );
});

export interface DockItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"> {
  /** Tekst die boven het icoon verschijnt bij het zweven. */
  label?: React.ReactNode;
  /** Stipje eronder, bv. voor "staat open". */
  active?: boolean;
  /** Rendert als link in plaats van als knop. */
  href?: string;
}

/** Eén icoon in de dock. */
export const DockItem = React.forwardRef<HTMLButtonElement, DockItemProps>(function DockItem(
  { label, active, href, className, children, ...rest },
  ref
) {
  const context = React.useContext(DockContext);
  if (!context) throw new Error("DockItem moet binnen <Dock> staan.");
  const rustig = useReducedMotion();

  const eigen = React.useRef<HTMLDivElement>(null);

  /* Afstand tussen het midden van dit item en de muis. */
  const verschil = useTransform(context.muisX, (muis: number) => {
    const rect = eigen.current?.getBoundingClientRect();
    if (!rect) return Number.POSITIVE_INFINITY;
    const midden = context.vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2;
    return muis - midden;
  });

  const doel = useTransform(
    verschil,
    [-context.afstand, 0, context.afstand],
    [context.grootte, context.vergroting, context.grootte],
    { clamp: true }
  );
  const maat = useSpring(doel, { stiffness: 260, damping: 22, mass: 0.2 });

  const inhoud = (
    <>
      <span className="grid place-items-center w-[52%] h-[52%] [&>svg]:w-full [&>svg]:h-full">{children}</span>
      {label && <span className="absolute bottom-[calc(100%_+_8px)] left-[50%] [transform:translateX(-50%)] py-[3px] px-[8px] whitespace-nowrap pointer-events-none opacity-[0] border border-solid border-border rounded-xs bg-surface shadow-md text-[12px] text-text [transition:opacity_var(--dur-fast)] [.ui-dock-item:hover_&]:opacity-[1] [.ui-dock-item:focus-visible_&]:opacity-[1] [.ui-dock-vertical_&]:bottom-auto [.ui-dock-vertical_&]:left-[calc(100%_+_8px)] [.ui-dock-vertical_&]:top-[50%] [.ui-dock-vertical_&]:[transform:translateY(-50%)]">{label}</span>}
      {active && <span className="absolute bottom-[-5px] left-[50%] [transform:translateX(-50%)] w-[4px] h-[4px] rounded-full bg-accent [.ui-dock-vertical_&]:bottom-auto [.ui-dock-vertical_&]:left-[-5px] [.ui-dock-vertical_&]:top-[50%] [.ui-dock-vertical_&]:[transform:translateY(-50%)]" aria-hidden="true" />}
    </>
  );

  return (
    <motion.div
      ref={eigen}
      className="grid place-items-center flex-none"
      style={rustig ? { width: context.grootte, height: context.grootte } : { width: maat, height: maat }}
    >
      {href ? (
        <a href={href} className={cn("ui-dock-item relative grid place-items-center w-full h-full p-0 border border-solid border-border rounded-md bg-surface text-text-2 cursor-pointer no-underline [transition:color_var(--dur-fast),_border-color_var(--dur-fast)] hover:text-accent hover:border-accent focus-visible:outline-none focus-visible:shadow-ring", className)} aria-label={typeof label === "string" ? label : undefined}>
          {inhoud}
        </a>
      ) : (
        <button
          ref={ref}
          type="button"
          className={cn("ui-dock-item relative grid place-items-center w-full h-full p-0 border border-solid border-border rounded-md bg-surface text-text-2 cursor-pointer no-underline [transition:color_var(--dur-fast),_border-color_var(--dur-fast)] hover:text-accent hover:border-accent focus-visible:outline-none focus-visible:shadow-ring", className)}
          aria-label={typeof label === "string" ? label : undefined}
          {...rest}
        >
          {inhoud}
        </button>
      )}
    </motion.div>
  );
});
