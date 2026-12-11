"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
    <div ref={veld} className={cn("lui-evade", className)} data-ready={ready ? "" : undefined} style={style}>
      <button
        ref={(el) => {
          knop.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        type="submit"
        className="lui-evade-btn"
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
        <p className="lui-evade-hint" id={`${id}-hint`} aria-live="polite">
          <span className="lui-evade-dot" aria-hidden="true" />
          {hint}
        </p>
      )}
    </div>
  );
});
