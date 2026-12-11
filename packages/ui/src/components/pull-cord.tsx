"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";

export interface PullCordProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  on?: boolean;
  defaultOn?: boolean;
  onOnChange?: (on: boolean) => void;
  /** Hoe ver (px) je moet trekken voor het licht wisselt. */
  threshold?: number;
  /** Naam van het koord voor schermlezers. */
  label?: string;
  /** Korte uitleg onder de lamp zolang het licht uit is. */
  hint?: React.ReactNode;
  /** Inhoud die pas verschijnt als het licht aan is, bv. een formulier. */
  children?: React.ReactNode;
}

const MAX = 90;

/**
 * PullCord — een hanglamp met trekkoord. Trek het koord naar beneden (of klik erop, of
 * gebruik Enter/spatie) en het licht gaat aan; dan verschijnt de inhoud eronder.
 */
export const PullCord = React.forwardRef<HTMLDivElement, PullCordProps>(function PullCord(
  { on, defaultOn = false, onOnChange, threshold = 60, label = "Licht", hint, className, style, children, ...rest },
  ref
) {
  const [aan, setAan] = useControllableState<boolean>({ value: on, defaultValue: defaultOn, onChange: onOnChange });
  const [y, setY] = React.useState(0);
  const [slepen, setSlepen] = React.useState(false);
  const start = React.useRef<number | null>(null);
  const negeerKlik = React.useRef(false);
  const inhoud = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = inhoud.current;
    if (!el) return;
    if (aan) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [aan]);

  return (
    <div
      ref={ref}
      className={cn("lui-pullcord", className)}
      data-state={aan ? "on" : "off"}
      style={{ ...style, ["--lui-pullcord-y" as string]: `${y}px` }}
      {...rest}
    >
      <div className="lui-pullcord-lamp" aria-hidden="true">
        <span className="lui-pullcord-wire" />
        <svg className="lui-pullcord-shade" viewBox="0 0 120 56">
          <path d="M14 54 C14 26 34 8 60 8 C86 8 106 26 106 54 Z" />
        </svg>
        <span className="lui-pullcord-bulb" />
        <span className="lui-pullcord-beam" />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={aan}
        aria-label={label}
        className="lui-pullcord-cord"
        data-dragging={slepen ? "" : undefined}
        onPointerDown={(e) => {
          start.current = e.clientY;
          negeerKlik.current = false;
          setSlepen(true);
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const dy = Math.max(0, Math.min(MAX, e.clientY - start.current));
          if (dy > 4) negeerKlik.current = true;
          setY(dy);
        }}
        onPointerUp={() => {
          if (start.current === null) return;
          if (y >= threshold) setAan(!aan);
          start.current = null;
          setSlepen(false);
          setY(0);
        }}
        onPointerCancel={() => {
          start.current = null;
          setSlepen(false);
          setY(0);
        }}
        onClick={() => {
          // Na slepen telt de klik niet; een gewone klik of Enter/spatie trekt één keer aan het koord.
          if (negeerKlik.current) {
            negeerKlik.current = false;
            return;
          }
          setAan(!aan);
        }}
      >
        <span className="lui-pullcord-string" />
        <span className="lui-pullcord-knob" />
      </button>
      {hint && !aan && <p className="lui-pullcord-hint">{hint}</p>}
      <div ref={inhoud} className="lui-pullcord-content" aria-hidden={!aan || undefined}>
        {children}
      </div>
    </div>
  );
});
