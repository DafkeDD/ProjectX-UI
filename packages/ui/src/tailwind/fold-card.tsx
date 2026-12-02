"use client";
import * as React from "react";
import { cn } from "./tw";

export interface FoldCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Wat er op de dichte klep staat. */
  cover: React.ReactNode;
  /** Wat eronder tevoorschijn komt. */
  children?: React.ReactNode;
  /** Opent bij hover (standaard) of pas bij een klik. */
  trigger?: "hover" | "click";
  /** Welke kant de klep opendraait. */
  side?: "left" | "right" | "top";
  /** Hoe ver de klep opendraait, in graden. */
  angle?: number;
  /** Diepte van het perspectief in pixels; lager oogt sterker. */
  perspective?: number;
  /** Verhouding van de kaart, bv. 3 / 4. */
  aspectRatio?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Toegankelijke naam, bv. "Ontdek meer". */
  label?: string;
  /** Opmaak van de klep zelf, bv. een verloop of een achtergrondafbeelding. */
  coverStyle?: React.CSSProperties;
  /** Opmaak van het vlak eronder. */
  insideStyle?: React.CSSProperties;
}

/**
 * FoldCard — kaart met een klep die opendraait en de inhoud eronder toont.
 * Werkt met een 3D-transform op de klep; de inhoud eronder blijft gewoon
 * tekst, dus ze is leesbaar en selecteerbaar zodra de kaart open is.
 */
export const FoldCard = React.forwardRef<HTMLDivElement, FoldCardProps>(function FoldCard(
  {
    cover,
    children,
    trigger = "hover",
    side = "left",
    angle = 105,
    perspective = 1400,
    aspectRatio = 3 / 4,
    open,
    defaultOpen,
    onOpenChange,
    label = "Openvouwen",
    coverStyle,
    insideStyle,
    className,
    style,
    ...rest
  },
  ref
) {
  const [intern, setIntern] = React.useState(defaultOpen ?? false);
  const uit = open ?? intern;

  const zet = (waarde: boolean) => {
    if (open === undefined) setIntern(waarde);
    onOpenChange?.(waarde);
  };

  /* Bij hover openen we op muis en focus; bij klik alleen op klik en Enter. */
  const opHover = trigger === "hover";

  return (
    <div
      ref={ref}
      className={cn("ui-foldcard [--lui-fold-angle:105deg] [--lui-fold-perspective:1400px] relative w-full max-w-[340px] [perspective:var(--lui-fold-perspective)] rounded-lg", className)}
      data-open={uit ? "" : undefined}
      data-side={side}
      style={{
        ...style,
        aspectRatio: String(aspectRatio),
        ["--lui-fold-angle" as string]: `${angle}deg`,
        ["--lui-fold-perspective" as string]: `${perspective}px`,
      }}
      onMouseEnter={opHover ? () => zet(true) : undefined}
      onMouseLeave={opHover ? () => zet(false) : undefined}
      {...rest}
    >
      <div className="absolute inset-0 overflow-hidden flex flex-col justify-end gap-[10px] p-[20px] rounded-lg border border-solid border-border bg-surface shadow-md" style={insideStyle}>{children}</div>

      <button
        type="button"
        className="absolute inset-0 z-[1] p-0 border-0 rounded-lg overflow-hidden bg-surface-3 text-text cursor-pointer [transform-origin:left_center] [transform-style:preserve-3d] [transition:transform_var(--dur-slow)_var(--ease-out),_box-shadow_var(--dur-slow)_var(--ease-out)] shadow-md [.ui-foldcard[data-side='right']_&]:[transform-origin:right_center] [.ui-foldcard[data-side='top']_&]:[transform-origin:center_top] [.ui-foldcard[data-open]_&]:[transform:rotateY(calc(var(--lui-fold-angle)_*_-1))] [.ui-foldcard[data-open]_&]:shadow-[18px_0_40px_rgba(2,_6,_23,_.22)] [.ui-foldcard[data-side='right'][data-open]_&]:[transform:rotateY(var(--lui-fold-angle))] [.ui-foldcard[data-side='right'][data-open]_&]:shadow-[-18px_0_40px_rgba(2,_6,_23,_.22)] [.ui-foldcard[data-side='top'][data-open]_&]:[transform:rotateX(var(--lui-fold-angle))] [.ui-foldcard[data-side='top'][data-open]_&]:shadow-[0_18px_40px_rgba(2,_6,_23,_.22)] focus-visible:outline-none focus-visible:shadow-[var(--ring),_var(--sh-md)] motion-reduce:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:[.ui-foldcard[data-open]_&]:[transform:none] motion-reduce:[.ui-foldcard[data-open]_&]:opacity-[0] motion-reduce:[.ui-foldcard[data-open]_&]:pointer-events-none motion-reduce:[.ui-foldcard[data-side='right'][data-open]_&]:[transform:none] motion-reduce:[.ui-foldcard[data-side='right'][data-open]_&]:opacity-[0] motion-reduce:[.ui-foldcard[data-side='right'][data-open]_&]:pointer-events-none motion-reduce:[.ui-foldcard[data-side='top'][data-open]_&]:[transform:none] motion-reduce:[.ui-foldcard[data-side='top'][data-open]_&]:opacity-[0] motion-reduce:[.ui-foldcard[data-side='top'][data-open]_&]:pointer-events-none"
        style={coverStyle}
        aria-expanded={uit}
        aria-label={label}
        onClick={opHover ? undefined : () => zet(!uit)}
        onFocus={opHover ? () => zet(true) : undefined}
        onBlur={opHover ? () => zet(false) : undefined}
        /* Dicht is de klep de knop; open mag ze de inhoud niet blokkeren. */
        tabIndex={uit && opHover ? -1 : 0}
      >
        <span className="flex flex-col justify-end gap-[8px] w-full h-full p-[20px] text-start [backface-visibility:hidden]">{cover}</span>
      </button>
    </div>
  );
});
