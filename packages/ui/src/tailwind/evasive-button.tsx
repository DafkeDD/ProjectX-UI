"use client";
import * as React from "react";
import { cn } from "./tw";

export interface EvasiveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Klaar om te klikken? Zolang dit false is, schuift de knop weg van de muis. */
  ready: boolean;
  /** Hoe ver de knop mag uitwijken, in pixels (horizontaal; verticaal de helft). */
  range?: number;
  /** Uitleg waarom de knop nog niet werkt; ook voorgelezen. */
  hint?: React.ReactNode;
}

/**
 * EvasiveButton — verzendknop die wegspringt van de muis zolang het formulier
 * nog niet klopt, en stil blijft staan zodra het wel klopt. Met het toetsenbord
 * springt hij nooit weg: daar is hij gewoon uitgeschakeld tot hij klaar is,
 * en ook niet bij prefers-reduced-motion of op een aanraakscherm.
 */
export const EvasiveButton = React.forwardRef<HTMLButtonElement, EvasiveButtonProps>(function EvasiveButton(
  { ready, range = 90, hint, className, style, onClick, children, ...rest },
  ref
) {
  const veld = React.useRef<HTMLDivElement>(null);
  const knop = React.useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const id = React.useId();

  React.useEffect(() => {
    if (ready) {
      setPos({ x: 0, y: 0 });
      return;
    }
    // Wie minder beweging vraagt, krijgt een gewone uitgeschakelde knop.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const opBeweeg = (e: PointerEvent) => {
      const el = knop.current;
      if (!el || e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const afstand = Math.hypot(dx, dy);
      const grens = Math.max(r.width, r.height) / 2 + 36;
      if (afstand > grens) return;
      // Duw weg langs de lijn muis → knop; aan de rand van het bereik keert hij om.
      const kracht = (grens - afstand) / grens;
      setPos((p) => {
        let x = p.x + (dx / (afstand || 1)) * 60 * kracht + (afstand < 4 ? 40 : 0);
        let y = p.y + (dy / (afstand || 1)) * 30 * kracht;
        if (Math.abs(x) > range) x = -Math.sign(x) * range * 0.6;
        if (Math.abs(y) > range / 2) y = -Math.sign(y) * (range / 2) * 0.6;
        return { x, y };
      });
    };
    window.addEventListener("pointermove", opBeweeg);
    return () => window.removeEventListener("pointermove", opBeweeg);
  }, [ready, range]);

  return (
    <div ref={veld} className={cn("ui-evade grid [justify-items:center] gap-[10px] py-[10px] px-0", className)} data-ready={ready ? "" : undefined} style={style}>
      <button
        ref={(el) => {
          knop.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        type="submit"
        className="relative z-[1] h-[calc(40px_*_var(--density))] py-0 px-[26px] border border-solid border-border-strong rounded-full bg-surface-2 text-text-2 text-sm font-[650] cursor-not-allowed [transition:transform_.28s_var(--ease-out),_background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease)] [.ui-evade[data-ready]_&]:bg-accent [.ui-evade[data-ready]_&]:border-accent [.ui-evade[data-ready]_&]:text-accent-fg [.ui-evade[data-ready]_&]:cursor-pointer [.ui-evade[data-ready]_&]:[animation:lui-evade-klaar_.5s_var(--ease-out)] [.ui-evade[data-ready]_&]:hover:[background:var(--accent-hover,_var(--accent))] focus-visible:outline-none focus-visible:shadow-ring motion-reduce:[transition:none] motion-reduce:[.ui-evade[data-ready]_&]:[animation:none]"
        aria-disabled={!ready || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        onClick={(e) => {
          if (!ready) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        {...rest}
      >
        {children}
      </button>
      {hint && (
        <p className="m-0 inline-flex items-center gap-[7px] text-[12.5px] text-text-3" id={`${id}-hint`} aria-live="polite">
          <span className="w-[6px] h-[6px] rounded-full bg-amber [.ui-evade[data-ready]_&]:bg-green" aria-hidden="true" />
          {hint}
        </p>
      )}
    </div>
  );
});
