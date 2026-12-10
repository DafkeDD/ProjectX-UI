"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-pullcord relative grid [justify-items:center] w-full min-h-[380px] p-[0_16px_20px] rounded-xl bg-[color:var(--sidebar-ink)] overflow-hidden isolate [transition:background_.5s_var(--ease)] data-[state=on]:bg-surface-2", className)}
      data-state={aan ? "on" : "off"}
      style={{ ...style, ["--lui-pullcord-y" as string]: `${y}px` }}
      {...rest}
    >
      <div className="relative grid [justify-items:center] w-[120px]" aria-hidden="true">
        <span className="w-[2px] h-[26px] bg-text-3" />
        <svg className="block w-[120px] h-[56px] fill-text-2 [transition:fill_.5s_var(--ease)]" viewBox="0 0 120 56">
          <path d="M14 54 C14 26 34 8 60 8 C86 8 106 26 106 54 Z" />
        </svg>
        <span className="w-[26px] h-[13px] mt-[-2px] rounded-[0_0_13px_13px] bg-text-3 [transition:background_.3s_var(--ease)] [.ui-pullcord[data-state='on']_&]:bg-amber" />
        <span className="absolute top-[76px] left-[50%] z-[-1] w-[420px] h-[420px] ml-[-210px] [clip-path:polygon(42%_0,_58%_0,_100%_100%,_0_100%)] bg-amber opacity-[0] [transition:opacity_.45s_var(--ease)] [.ui-pullcord[data-state='on']_&]:opacity-[.1]" />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={aan}
        aria-label={label}
        className="ui-pullcord-cord absolute top-[66px] left-[calc(50%_+_34px)] grid [justify-items:center] z-[2] w-[24px] p-0 border-0 bg-transparent cursor-grab [touch-action:none] [transform:translateY(var(--lui-pullcord-y))] [transition:transform_.5s_var(--ease-pop)] data-[dragging]:cursor-grabbing data-[dragging]:[transition:none] focus-visible:outline-none [&:active:not([data-dragging])]:[animation:lui-pullcord-tik_.35s_var(--ease-pop)] motion-reduce:[transition:none] motion-reduce:[&:active:not([data-dragging])]:[animation:none]"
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
        <span className="w-[1.5px] h-[46px] bg-text-3" />
        <span className="[.ui-pullcord-cord:focus-visible_&]:shadow-ring w-[11px] h-[11px] mt-[-1px] rounded-full bg-amber [transition:transform_var(--dur)_var(--ease-pop)] [.ui-pullcord-cord:hover_&]:[transform:scale(1.25)]" />
      </button>
      {hint && !aan && <p className="m-[72px_0_0] text-[12.5px] text-[color:var(--sidebar-ink-text)] text-center">{hint}</p>}
      <div ref={inhoud} className="w-full max-w-[320px] mt-[44px] opacity-[0] invisible [transform:translateY(12px)] [transition:opacity_.45s_.1s_var(--ease),_transform_.45s_.1s_var(--ease-out),_visibility_0s_.55s] [.ui-pullcord[data-state='on']_&]:opacity-[1] [.ui-pullcord[data-state='on']_&]:visible [.ui-pullcord[data-state='on']_&]:[transform:none] [.ui-pullcord[data-state='on']_&]:[transition-delay:.15s,_.15s,_0s] motion-reduce:[transition:none]" aria-hidden={!aan || undefined}>
        {children}
      </div>
    </div>
  );
});
