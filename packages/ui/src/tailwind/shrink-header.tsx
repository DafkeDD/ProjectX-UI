"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <header ref={ref} className={cn("ui-shrinkhead sticky top-0 z-[5] grid gap-[10px] p-[22px_16px_14px] bg-surface border-b border-solid border-b-transparent [transition:padding_var(--dur)_var(--ease-out),_border-color_var(--dur),_box-shadow_var(--dur)] data-[shrunk]:pt-[10px] data-[shrunk]:pb-[10px] data-[shrunk]:border-b-border data-[shrunk]:shadow-sm motion-reduce:[transition:none]", className)} data-shrunk={klein ? "" : undefined} {...rest}>
      <div className="flex items-end justify-between gap-[12px] [.ui-shrinkhead[data-shrunk]_&]:items-center">
        <div className="grid min-w-0">
          {eyebrow && <span className="max-h-[20px] overflow-hidden text-[11px] font-[650] tracking-[.08em] uppercase text-text-3 [transition:max-height_var(--dur)_var(--ease-out),_opacity_var(--dur)] [.ui-shrinkhead[data-shrunk]_&]:max-h-0 [.ui-shrinkhead[data-shrunk]_&]:opacity-[0] motion-reduce:[transition:none]">{eyebrow}</span>}
          <h2 className="m-0 text-[28px] font-[750] tracking-[-.02em] leading-[1.15] text-text whitespace-nowrap overflow-hidden text-ellipsis [transform-origin:0_50%] [transition:font-size_var(--dur)_var(--ease-out)] [.ui-shrinkhead[data-shrunk]_&]:text-[17px] motion-reduce:[transition:none]">{title}</h2>
        </div>
        {actions && <div className="flex items-center gap-[6px] flex-none">{actions}</div>}
      </div>
      {children}
    </header>
  );
});
