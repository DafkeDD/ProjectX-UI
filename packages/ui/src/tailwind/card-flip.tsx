"use client";
import * as React from "react";
import { cn } from "./tw";

export interface CardFlipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  front: React.ReactNode;
  back: React.ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** "click": klik of Enter draait; "hover": muis erover (en focus) draait; "manual": alleen via flipped. */
  trigger?: "click" | "hover" | "manual";
  /** Draairichting. */
  axis?: "y" | "x";
  /** Naam voor schermlezers, bv. "Kaart omdraaien". */
  label?: string;
}

/**
 * CardFlip — een kaart met een voor- en achterkant die in 3D omdraait. De kant die niet
 * zichtbaar is, is verborgen voor schermlezers.
 */
export const CardFlip = React.forwardRef<HTMLDivElement, CardFlipProps>(function CardFlip(
  { front, back, flipped, defaultFlipped = false, onFlippedChange, trigger = "click", axis = "y", label = "Kaart omdraaien", className, onClick, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest },
  ref
) {
  const [eigen, setEigen] = React.useState(defaultFlipped);
  const om = flipped ?? eigen;
  const zet = (v: boolean) => {
    if (v === om) return;
    if (flipped === undefined) setEigen(v);
    onFlippedChange?.(v);
  };
  const klik = trigger === "click";
  const hover = trigger === "hover";
  return (
    <div
      ref={ref}
      className={cn("ui-cardflip relative block [perspective:900px] rounded-lg outline-none [&[role='button']]:cursor-pointer focus-visible:shadow-ring", className)}
      data-axis={axis}
      data-flipped={om ? "" : undefined}
      role={klik ? "button" : undefined}
      tabIndex={klik || hover ? 0 : undefined}
      aria-pressed={klik ? om : undefined}
      aria-label={klik ? label : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && klik) zet(!om);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && klik && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          zet(!om);
        }
      }}
      onMouseEnter={(e) => { onMouseEnter?.(e); if (hover) zet(true); }}
      onMouseLeave={(e) => { onMouseLeave?.(e); if (hover) zet(false); }}
      onFocus={(e) => { onFocus?.(e); if (hover) zet(true); }}
      onBlur={(e) => { onBlur?.(e); if (hover) zet(false); }}
      {...rest}
    >
      <div className="relative grid rounded-[inherit] [transform-style:preserve-3d] [transition:transform_.6s_var(--ease-out)] [.ui-cardflip[data-flipped]_&]:[transform:rotateY(180deg)] [.ui-cardflip[data-axis='x'][data-flipped]_&]:[transform:rotateX(180deg)] motion-reduce:[transition:none]">
        <div className="[grid-area:1_/_1] min-w-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] rounded-[inherit] border border-solid border-border bg-surface text-text p-[18px] shadow-sm data-[side=back]:[transform:rotateY(180deg)] data-[side=back]:bg-surface-2 [.ui-cardflip[data-axis='x']_&]:data-[side=back]:[transform:rotateX(180deg)]" data-side="front" aria-hidden={om || undefined}>{front}</div>
        <div className="[grid-area:1_/_1] min-w-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden] rounded-[inherit] border border-solid border-border bg-surface text-text p-[18px] shadow-sm data-[side=back]:[transform:rotateY(180deg)] data-[side=back]:bg-surface-2 [.ui-cardflip[data-axis='x']_&]:data-[side=back]:[transform:rotateX(180deg)]" data-side="back" aria-hidden={!om || undefined}>{back}</div>
      </div>
    </div>
  );
});
