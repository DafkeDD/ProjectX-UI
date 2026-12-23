"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

export interface StarButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Aantal zonder jouw ster; met ster komt er 1 bij. Laat weg voor een knop zonder teller. */
  count?: number;
  /** Naam voor schermlezers. */
  label?: string;
  size?: "sm" | "md";
}

/**
 * StarButton — ster met teller. Een klik vult de ster, laat een kort vonkje springen en
 * rolt de teller één omhoog; nog een klik draait het terug.
 */
export const StarButton = React.forwardRef<HTMLButtonElement, StarButtonProps>(function StarButton(
  { pressed, defaultPressed = false, onPressedChange, count, label = "Ster", size = "md", className, onClick, ...rest },
  ref
) {
  const [eigen, setEigen] = React.useState(defaultPressed);
  const aan = pressed ?? eigen;
  const [puls, setPuls] = React.useState(0);
  const totaal = count === undefined ? undefined : count + (aan ? 1 : 0);

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={aan}
      aria-label={totaal === undefined ? label : `${label}, ${totaal}`}
      className={cn("lui-starbtn", className)}
      data-size={size}
      data-pressed={aan ? "" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        const nieuw = !aan;
        if (pressed === undefined) setEigen(nieuw);
        if (nieuw) setPuls((n) => n + 1);
        onPressedChange?.(nieuw);
      }}
      {...rest}
    >
      <span className="lui-starbtn-icon" aria-hidden="true">
        <span key={puls} className="lui-starbtn-star" data-pop={puls ? "" : undefined}>
          <Icon name="star" size={size === "sm" ? 15 : 18} />
        </span>
        {aan && puls ? (
          <span key={"v" + puls} className="lui-starbtn-sparks">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} style={{ transform: `rotate(${i * 60}deg)` }} />
            ))}
          </span>
        ) : null}
      </span>
      {totaal !== undefined ? (
        <span className="lui-starbtn-count" aria-hidden="true">
          <span key={totaal} className="lui-starbtn-digit" data-dir={aan ? "up" : "down"}>
            {totaal}
          </span>
        </span>
      ) : null}
    </button>
  );
});
