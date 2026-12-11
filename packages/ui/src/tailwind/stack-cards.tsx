"use client";
import * as React from "react";
import { cn } from "./tw";

export interface StackCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Afstand (px) van de bovenrand waar de kaarten blijven plakken. */
  top?: number;
  /** Hoeveel elke volgende kaart lager blijft liggen, zodat je de randen ziet. */
  offset?: number;
  /** Hoeveel een kaart krimpt per kaart die erop landt (0–1). */
  shrink?: number;
}

/**
 * StackCards — kaarten die bij het scrollen blijven plakken en op elkaar landen.
 * Elke kaart die onder een andere verdwijnt, krimpt een beetje.
 * Werkt in de pagina en in elk scrollend paneel.
 */
export const StackCards = React.forwardRef<HTMLDivElement, StackCardsProps>(function StackCards(
  { top = 16, offset = 14, shrink = 0.05, className, style, children, ...rest },
  ref
) {
  const eigen = React.useRef<HTMLDivElement | null>(null);
  const kaarten = React.Children.toArray(children);

  React.useEffect(() => {
    const el = eigen.current;
    if (!el) return;
    let frame = 0;
    const meet = () => {
      frame = 0;
      const items = Array.from(el.children) as HTMLElement[];
      const randen = items.map((item) => item.getBoundingClientRect().top);
      items.forEach((item, i) => {
        // Tel hoeveel latere kaarten al tegen deze aan liggen.
        let bovenop = 0;
        for (let j = i + 1; j < items.length; j++) if (randen[j] - randen[i] <= offset * (j - i) + 2) bovenop++;
        item.style.setProperty("--lui-stackcards-s", String(Math.max(0.6, 1 - bovenop * shrink)));
        item.toggleAttribute("data-covered", bovenop > 0);
      });
    };
    const plan = () => {
      if (!frame) frame = requestAnimationFrame(meet);
    };
    meet();
    document.addEventListener("scroll", plan, { capture: true, passive: true });
    window.addEventListener("resize", plan);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("scroll", plan, { capture: true });
      window.removeEventListener("resize", plan);
    };
  }, [offset, shrink, kaarten.length]);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn("grid gap-[28px] pb-[24px]", className)}
      style={{ ...style, ["--lui-stackcards-top" as string]: `${top}px`, ["--lui-stackcards-o" as string]: `${offset}px` }}
      {...rest}
    >
      {kaarten.map((kaart, i) => (
        <div key={i} className="sticky top-[calc(var(--lui-stackcards-top)_+_var(--lui-stackcards-i)_*_var(--lui-stackcards-o))] [transform:scale(var(--lui-stackcards-s,_1))] [transform-origin:50%_0] [transition:transform_var(--dur)_var(--ease-out),_filter_var(--dur)] data-[covered]:[filter:brightness(.94)] motion-reduce:[transition:none]" style={{ ["--lui-stackcards-i" as string]: i }}>
          {kaart}
        </div>
      ))}
    </div>
  );
});
