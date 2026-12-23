"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface FanCarouselCard {
  id: string;
  /** Naam voor de bolletjes en schermlezers. */
  label: string;
  content: React.ReactNode;
}

export interface FanCarouselTexts {
  /** {label} wordt ingevuld. */
  show: string;
  /** {n} en {total} worden ingevuld. */
  position: string;
  carousel: string;
}

export interface FanCarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  cards: FanCarouselCard[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Draaihoek per kaart in graden. */
  spread?: number;
  /** Hoeveel kaarten aan elke kant zichtbaar zijn. */
  visible?: number;
  texts?: Partial<FanCarouselTexts>;
}

const TEKST: FanCarouselTexts = { show: "Toon {label}", position: "{n} / {total}", carousel: "Kaartenwaaier" };
const tweeCijfers = (n: number) => String(n).padStart(2, "0");

/**
 * FanCarousel — kaarten in een waaier. De actieve kaart staat groot vooraan; klik een
 * kaart opzij, gebruik de bolletjes, de pijltjes of veeg om te wisselen.
 */
export const FanCarousel = React.forwardRef<HTMLDivElement, FanCarouselProps>(function FanCarousel(
  { cards, index, defaultIndex = 0, onIndexChange, spread = 7, visible = 2, texts, className, onKeyDown, style, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const n = cards.length;
  const [eigen, setEigen] = React.useState(defaultIndex);
  const actief = Math.min(Math.max(0, index ?? eigen), Math.max(0, n - 1));
  const veeg = React.useRef<{ x: number; id: number } | null>(null);

  const zet = (i: number) => {
    const v = Math.min(Math.max(0, i), n - 1);
    if (v === actief) return;
    if (index === undefined) setEigen(v);
    onIndexChange?.(v);
  };

  return (
    <div
      ref={ref}
      className={cn("lui-fancarousel", className)}
      role="region"
      aria-roledescription={t.carousel}
      aria-label={t.carousel}
      style={{ ...style, "--lui-fan-spread": `${spread}deg` } as React.CSSProperties}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          zet(actief + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          zet(actief - 1);
        }
      }}
      {...rest}
    >
      <div
        className="lui-fancarousel-stage"
        onPointerDown={(e) => {
          if (e.button === 0) veeg.current = { x: e.clientX, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          const v = veeg.current;
          veeg.current = null;
          if (!v || v.id !== e.pointerId) return;
          const dx = e.clientX - v.x;
          if (Math.abs(dx) > 40) zet(actief + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          veeg.current = null;
        }}
      >
        {cards.map((kaart, i) => {
          const d = i - actief;
          const verborgen = Math.abs(d) > visible;
          const isActief = d === 0;
          return (
            <div
              key={kaart.id}
              className="lui-fancarousel-card"
              data-active={isActief ? "" : undefined}
              data-hidden={verborgen ? "" : undefined}
              role="group"
              aria-roledescription="kaart"
              aria-label={kaart.label}
              aria-hidden={isActief ? undefined : true}
              style={{ "--lui-fan-d": d, "--lui-fan-abs": Math.abs(d), zIndex: 50 - Math.abs(d) } as React.CSSProperties}
            >
              <div className="lui-fancarousel-content" inert={isActief ? undefined : true}>
                {kaart.content}
              </div>
              {!isActief && !verborgen ? (
                <button type="button" tabIndex={-1} className="lui-fancarousel-pick" aria-label={t.show.replace("{label}", kaart.label)} onClick={() => zet(i)} />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="lui-fancarousel-nav">
        <span className="lui-fancarousel-count" aria-hidden="true">
          {t.position.replace("{n}", tweeCijfers(actief + 1)).replace("{total}", tweeCijfers(n))}
        </span>
        <div className="lui-fancarousel-dots" role="tablist" aria-label={t.carousel}>
          {cards.map((kaart, i) => (
            <button
              key={kaart.id}
              type="button"
              role="tab"
              className="lui-fancarousel-dot"
              aria-selected={i === actief}
              aria-label={kaart.label}
              tabIndex={i === actief ? 0 : -1}
              data-active={i === actief ? "" : undefined}
              onClick={() => zet(i)}
            />
          ))}
        </div>
      </div>
      <span className="lui-sr-only" aria-live="polite">
        {n ? `${cards[actief].label}, ${t.position.replace("{n}", String(actief + 1)).replace("{total}", String(n))}` : ""}
      </span>
    </div>
  );
});
