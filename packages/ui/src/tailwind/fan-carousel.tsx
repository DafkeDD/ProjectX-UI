"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("[--lui-fan-spread:7deg] grid [justify-items:center] gap-[18px] w-full", className)}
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
        className="relative grid place-items-center w-full max-w-[560px] py-[14px] px-0 [touch-action:pan-y]"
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
              className="ui-fancarousel-card [grid-area:1_/_1] relative w-[min(240px,_62%)] rounded-xl overflow-hidden bg-surface border border-solid border-border shadow-md select-none [transform-origin:50%_120%] [transform:translateX(calc(var(--lui-fan-d)_*_34%))_translateY(calc(var(--lui-fan-abs)_*_10px))_rotate(calc(var(--lui-fan-d)_*_var(--lui-fan-spread)))_scale(calc(1_-_var(--lui-fan-abs)_*_.08))] [transition:transform_.5s_cubic-bezier(.3,_1.25,_.5,_1),_opacity_.3s_var(--ease),_box-shadow_.3s_var(--ease)] data-[active]:shadow-xl data-[hidden]:opacity-[0] data-[hidden]:pointer-events-none [&:not([data-active]):hover]:shadow-lg motion-reduce:[transition:none]"
              data-active={isActief ? "" : undefined}
              data-hidden={verborgen ? "" : undefined}
              role="group"
              aria-roledescription="kaart"
              aria-label={kaart.label}
              aria-hidden={isActief ? undefined : true}
              style={{ "--lui-fan-d": d, "--lui-fan-abs": Math.abs(d), zIndex: 50 - Math.abs(d) } as React.CSSProperties}
            >
              <div className="[.ui-fancarousel-card:not([data-active])_&]:opacity-[.72] [transition:opacity_.3s_var(--ease)]" inert={isActief ? undefined : true}>
                {kaart.content}
              </div>
              {!isActief && !verborgen ? (
                <button type="button" tabIndex={-1} className="absolute inset-0 w-full h-full p-0 border-0 bg-transparent cursor-pointer" aria-label={t.show.replace("{label}", kaart.label)} onClick={() => zet(i)} />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-[12px]">
        <span className="text-[12px] text-text-3 tabular-nums" aria-hidden="true">
          {t.position.replace("{n}", tweeCijfers(actief + 1)).replace("{total}", tweeCijfers(n))}
        </span>
        <div className="flex items-center gap-[6px]" role="tablist" aria-label={t.carousel}>
          {cards.map((kaart, i) => (
            <button
              key={kaart.id}
              type="button"
              role="tab"
              className="w-[6px] h-[6px] p-0 border-0 rounded-full bg-border-strong cursor-pointer [transition:width_.3s_var(--ease-out),_background_var(--dur)] data-[active]:w-[22px] data-[active]:bg-accent focus-visible:outline-none focus-visible:shadow-ring motion-reduce:[transition:none]"
              aria-selected={i === actief}
              aria-label={kaart.label}
              tabIndex={i === actief ? 0 : -1}
              data-active={i === actief ? "" : undefined}
              onClick={() => zet(i)}
            />
          ))}
        </div>
      </div>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" aria-live="polite">
        {n ? `${cards[actief].label}, ${t.position.replace("{n}", String(actief + 1)).replace("{total}", String(n))}` : ""}
      </span>
    </div>
  );
});
