"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-starbtn inline-flex items-center gap-[8px] h-[38px] p-[0_14px_0_10px] rounded-full border border-solid border-border bg-surface text-text-2 text-[14px] font-semibold cursor-pointer [transition:border-color_var(--dur),_background_var(--dur),_color_var(--dur)] data-[size=sm]:h-[30px] data-[size=sm]:p-[0_10px_0_7px] data-[size=sm]:gap-[6px] data-[size=sm]:text-[12.5px] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring data-[pressed]:[border-color:color-mix(in_oklab,_var(--amber)_45%,_var(--border))] data-[pressed]:text-text", className)}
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
      <span className="relative grid place-items-center" aria-hidden="true">
        <span key={puls} className="grid text-text-3 [transition:color_var(--dur)] [&_svg]:[transition:fill_var(--dur)] [.ui-starbtn[data-pressed]_&]:text-amber [.ui-starbtn[data-pressed]_&]:[&_svg]:fill-amber [.ui-starbtn[data-pressed]_&]:data-[pop]:[animation:lui-starbtn-pop_.45s_var(--ease-pop)] motion-reduce:data-[pop]:[animation:none]" data-pop={puls ? "" : undefined}>
          <Icon name="star" size={size === "sm" ? 15 : 18} />
        </span>
        {aan && puls ? (
          <span key={"v" + puls} className="absolute inset-0 pointer-events-none [&>i]:absolute [&>i]:left-[50%] [&>i]:top-[50%] [&>i]:w-[2px] [&>i]:h-[5px] [&>i]:m-[-2.5px_0_0_-1px] [&>i::before]:content-[''] [&>i::before]:absolute [&>i::before]:inset-0 [&>i::before]:rounded-[2px] [&>i::before]:bg-amber [&>i::before]:[animation:lui-starbtn-vonk_.5s_var(--ease-out)_both] motion-reduce:[&>i::before]:[animation:none] motion-reduce:hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} style={{ transform: `rotate(${i * 60}deg)` }} />
            ))}
          </span>
        ) : null}
      </span>
      {totaal !== undefined ? (
        <span className="inline-grid overflow-hidden h-[1.3em] leading-[1.3em] tabular-nums" aria-hidden="true">
          <span key={totaal} className="[animation:lui-starbtn-op_.3s_var(--ease-out)] data-[dir=down]:[animation-name:lui-starbtn-neer] motion-reduce:[animation:none]" data-dir={aan ? "up" : "down"}>
            {totaal}
          </span>
        </span>
      ) : null}
    </button>
  );
});
