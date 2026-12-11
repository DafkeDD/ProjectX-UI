"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface ShrinkHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** Kleine tekst boven de titel, verdwijnt bij het krimpen. */
  eyebrow?: React.ReactNode;
  /** Knoppen of een avatar rechts. */
  actions?: React.ReactNode;
  /** Meet het scrollen van dit element in plaats van dat van de pagina. */
  target?: React.RefObject<HTMLElement | null>;
  /** Na hoeveel pixels scrollen de kop krimpt. */
  threshold?: number;
  onShrinkChange?: (shrunk: boolean) => void;
}

/**
 * ShrinkHeader — grote kop die bij het scrollen krimpt tot een smalle balk en blijft staan.
 * Zet hem bovenaan de pagina of bovenaan een scrollend paneel (via target).
 */
export const ShrinkHeader = React.forwardRef<HTMLElement, ShrinkHeaderProps>(function ShrinkHeader(
  { title, eyebrow, actions, target, threshold = 24, onShrinkChange, className, children, ...rest },
  ref
) {
  const [klein, setKlein] = React.useState(false);
  const melden = React.useRef(onShrinkChange);
  melden.current = onShrinkChange;

  React.useEffect(() => {
    let frame = 0;
    let vorige: boolean | null = null;
    const meet = () => {
      frame = 0;
      const y = target?.current ? target.current.scrollTop : window.scrollY;
      const nu = y > threshold;
      if (nu !== vorige) {
        vorige = nu;
        setKlein(nu);
        melden.current?.(nu);
      }
    };
    const plan = () => {
      if (!frame) frame = requestAnimationFrame(meet);
    };
    const bron: HTMLElement | Window = target?.current ?? window;
    meet();
    bron.addEventListener("scroll", plan, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      bron.removeEventListener("scroll", plan);
    };
  }, [target, threshold]);

  return (
    <header ref={ref} className={cn("lui-shrinkhead", className)} data-shrunk={klein ? "" : undefined} {...rest}>
      <div className="lui-shrinkhead-row">
        <div className="lui-shrinkhead-text">
          {eyebrow && <span className="lui-shrinkhead-eyebrow">{eyebrow}</span>}
          <h2 className="lui-shrinkhead-title">{title}</h2>
        </div>
        {actions && <div className="lui-shrinkhead-actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
});
