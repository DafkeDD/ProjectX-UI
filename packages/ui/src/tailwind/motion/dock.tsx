"use client";
import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "../tw";

interface DockContextValue {
  muisX: ReturnType<typeof useMotionValue<number>>;
  muisY: ReturnType<typeof useMotionValue<number>>;
  grootte: number;
  vergroting: number;
  afstand: number;
  vertical: boolean;
  radiaal: boolean;
  open: boolean;
}

const DockContext = React.createContext<DockContextValue | null>(null);

/** Plaats van een item in de radiale dock: hoek en volgnummer. */
const DockPlaatsContext = React.createContext<{ index: number; x: number; y: number } | null>(null);

export interface DockProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"> {
  /** Rustige grootte van een icoon in pixels. */
  size?: number;
  /** Grootte onder de muis. */
  magnification?: number;
  /** Binnen hoeveel pixels de vergroting begint. */
  distance?: number;
  vertical?: boolean;
  /**
   * "bar" (standaard): een rij. "radial": de iconen staan in een cirkel op een ronde
   * achtergrond, zoals een radiaal menu.
   */
  variant?: "bar" | "radial";
  /** Radiaal: straal van de cirkel waarop de iconen staan (px). Standaard berekend uit het aantal. */
  radius?: number;
  /** Radiaal: hoek van het eerste icoon in graden; -90 = bovenaan, met de klok mee. */
  startAngle?: number;
  /** Radiaal: inhoud in het midden, bv. een knop die het menu opent en sluit. */
  center?: React.ReactNode;
  /** Radiaal: false vouwt de iconen naar het midden (verborgen voor muis en schermlezer). */
  open?: boolean;
}

/** Standaardstraal: genoeg omtrek voor alle iconen op volle grootte, en ruimte voor het midden. */
export function dockRadius(aantal: number, size: number, magnification: number): number {
  const omtrek = aantal * (Math.max(size, magnification * 0.8) + 14);
  return Math.round(Math.max(size * 2, omtrek / (2 * Math.PI)));
}

/**
 * Dock — rij iconen die opzwelt onder de muis, zoals de dock van macOS.
 * De afstand tot de muis stuurt de grootte via een spring per item.
 * Met variant="radial" staan de iconen in een cirkel op een ronde achtergrond (radiaal menu).
 */
export const Dock = React.forwardRef<HTMLDivElement, DockProps>(function Dock(
  {
    size = 42,
    magnification = 68,
    distance = 130,
    vertical,
    variant = "bar",
    radius,
    startAngle = -90,
    center,
    open = true,
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const muisX = useMotionValue(Number.POSITIVE_INFINITY);
  const muisY = useMotionValue(Number.POSITIVE_INFINITY);
  const radiaal = variant === "radial";
  const items = React.Children.toArray(children).filter(React.isValidElement);
  const straal = radius ?? dockRadius(items.length, size, magnification);

  return (
    <DockContext.Provider
      value={{ muisX, muisY, grootte: size, vergroting: magnification, afstand: distance, vertical: Boolean(vertical) && !radiaal, radiaal, open }}
    >
      <motion.div
        ref={ref}
        className={cn("[--lui-dock-size:42px] flex items-end gap-[8px] py-[8px] px-[10px] border border-solid border-border rounded-lg bg-surface-2 shadow-md w-[max-content]", vertical && !radiaal && "ui-dock-vertical flex-col items-start", radiaal && "ui-dock-radial relative block p-0 [--lui-dock-span:calc(2_*_var(--lui-dock-radius)_+_var(--lui-dock-max)_+_20px)] w-[var(--lui-dock-span)] h-[var(--lui-dock-span)] border-0 rounded-full bg-transparent shadow-none [--lui-dock-inner:calc(var(--lui-dock-radius)_-_var(--lui-dock-size)_/_2_-_10px)] before:content-[''] before:absolute before:inset-0 before:border before:border-solid before:border-border before:rounded-full before:shadow-md before:bg-[radial-gradient(circle_closest-side,_var(--surface)_0_var(--lui-dock-inner),_var(--surface-2)_calc(var(--lui-dock-inner)_+_1px))] before:[transition:transform_var(--dur-slow)_var(--ease-out),_opacity_var(--dur-slow)] data-[state=closed]:before:[transform:scale(.15)] data-[state=closed]:before:opacity-[0] data-[state=closed]:pointer-events-none motion-reduce:before:[transition:none]", className)}
        data-state={radiaal ? (open ? "open" : "closed") : undefined}
        style={{
          ...style,
          ["--lui-dock-size" as string]: `${size}px`,
          ...(radiaal ? { ["--lui-dock-radius" as string]: `${straal}px`, ["--lui-dock-max" as string]: `${magnification}px` } : {}),
        }}
        onMouseMove={(event) => {
          muisX.set(vertical && !radiaal ? event.clientY : event.clientX);
          muisY.set(event.clientY);
        }}
        onMouseLeave={() => {
          muisX.set(Number.POSITIVE_INFINITY);
          muisY.set(Number.POSITIVE_INFINITY);
        }}
        {...rest}
      >
        {radiaal
          ? items.map((item, index) => {
              const hoek = ((startAngle + (360 / items.length) * index) * Math.PI) / 180;
              const x = Math.round(Math.cos(hoek) * straal * 100) / 100;
              const y = Math.round(Math.sin(hoek) * straal * 100) / 100;
              return (
                <DockPlaatsContext.Provider key={item.key ?? index} value={{ index, x, y }}>
                  {item}
                </DockPlaatsContext.Provider>
              );
            })
          : children}
        {radiaal && center !== undefined && <div className="[.ui-dock-radial[data-state='closed']_&]:pointer-events-auto absolute left-[50%] top-[50%] [transform:translate(-50%,_-50%)] grid place-items-center z-[1]">{center}</div>}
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

  const plaats = React.useContext(DockPlaatsContext);

  /* Afstand tussen het midden van dit item en de muis (radiaal: in twee richtingen). */
  const verschil = useTransform([context.muisX, context.muisY], ([muisX, muisY]: number[]) => {
    const rect = eigen.current?.getBoundingClientRect();
    if (!rect) return Number.POSITIVE_INFINITY;
    if (context.radiaal) {
      if (!Number.isFinite(muisX) || !Number.isFinite(muisY)) return Number.POSITIVE_INFINITY;
      return Math.hypot(muisX - (rect.left + rect.width / 2), muisY - (rect.top + rect.height / 2));
    }
    const midden = context.vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2;
    return muisX - midden;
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

  const dicht = context.radiaal && !context.open;
  const plaatsStijl = plaats
    ? {
        ["--lui-dock-x" as string]: `${plaats.x}px`,
        ["--lui-dock-y" as string]: `${plaats.y}px`,
        ["--lui-dock-i" as string]: plaats.index,
      }
    : {};

  return (
    <motion.div
      ref={eigen}
      className="grid place-items-center flex-none [.ui-dock-radial_&]:absolute [.ui-dock-radial_&]:left-[50%] [.ui-dock-radial_&]:top-[50%] [.ui-dock-radial_&]:[transform:translate(calc(-50%_+_var(--lui-dock-x)),_calc(-50%_+_var(--lui-dock-y)))] [.ui-dock-radial_&]:[transition:transform_var(--dur-slow)_var(--ease-out),_opacity_var(--dur-slow)] [.ui-dock-radial_&]:[transition-delay:calc(var(--lui-dock-i,_0)_*_25ms)] [.ui-dock-radial[data-state='closed']_&]:[transform:translate(-50%,_-50%)_scale(.2)] [.ui-dock-radial[data-state='closed']_&]:opacity-[0] [.ui-dock-radial[data-state='closed']_&]:pointer-events-none motion-reduce:[.ui-dock-radial_&]:[transition:none]"
      style={{ ...plaatsStijl, ...(rustig ? { width: context.grootte, height: context.grootte } : { width: maat, height: maat }) }}
      aria-hidden={dicht || undefined}
      inert={dicht || undefined}
    >
      {href ? (
        <a
          href={href}
          className={cn("ui-dock-item relative grid place-items-center w-full h-full p-0 border border-solid border-border rounded-md bg-surface text-text-2 cursor-pointer no-underline [transition:color_var(--dur-fast),_border-color_var(--dur-fast)] hover:text-accent hover:border-accent focus-visible:outline-none focus-visible:shadow-ring [.ui-dock-radial_&]:rounded-full", className)}
          aria-label={typeof label === "string" ? label : undefined}
          tabIndex={dicht ? -1 : undefined}
        >
          {inhoud}
        </a>
      ) : (
        <button
          ref={ref}
          type="button"
          className={cn("ui-dock-item relative grid place-items-center w-full h-full p-0 border border-solid border-border rounded-md bg-surface text-text-2 cursor-pointer no-underline [transition:color_var(--dur-fast),_border-color_var(--dur-fast)] hover:text-accent hover:border-accent focus-visible:outline-none focus-visible:shadow-ring [.ui-dock-radial_&]:rounded-full", className)}
          aria-label={typeof label === "string" ? label : undefined}
          tabIndex={dicht ? -1 : undefined}
          {...rest}
        >
          {inhoud}
        </button>
      )}
    </motion.div>
  );
});
