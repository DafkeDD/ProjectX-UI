"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
      className={cn("lui-cardflip", className)}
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
      <div className="lui-cardflip-inner">
        <div className="lui-cardflip-face" data-side="front" aria-hidden={om || undefined}>{front}</div>
        <div className="lui-cardflip-face" data-side="back" aria-hidden={!om || undefined}>{back}</div>
      </div>
    </div>
  );
});
