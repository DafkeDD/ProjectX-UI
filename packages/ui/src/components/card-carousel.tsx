"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { Icon } from "../icons/icon";

/* ------------------------------------------------------------------ */
/* GradientCard                                                        */
/* ------------------------------------------------------------------ */

export type GradientCardTone = "amber" | "blue" | "green" | "violet" | "red" | "accent";

export interface GradientCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Kleurverloop van de kaart; gebouwd uit de thematokens. */
  tone?: GradientCardTone;
  /** Kleine titel bovenaan, bv. "Coffee roast". */
  label?: React.ReactNode;
  /** Regel onder de titel, bv. "Batch 27". */
  sublabel?: React.ReactNode;
  /** Icoon rechtsboven. */
  icon?: React.ReactNode;
  /** Het grote getal. */
  value?: React.ReactNode;
  /** Eenheid naast het getal, bv. "°C". */
  unit?: React.ReactNode;
  /** Regel onderaan, bv. "Eerste kraak over 1:40". */
  footer?: React.ReactNode;
}

/**
 * GradientCard — grote kaart met een kleurverloop, een kerngetal en ruimte
 * voor een kleine grafiek (children). Gemaakt voor CardCarousel, maar werkt ook los.
 */
export const GradientCard = React.forwardRef<HTMLDivElement, GradientCardProps>(function GradientCard(
  { tone = "accent", label, sublabel, icon, value, unit, footer, className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} data-tone={tone} className={cn("lui-gc", `lui-gc-${tone}`, className)} {...rest}>
      {(label || sublabel || icon) && (
        <div className="lui-gc-head">
          <div className="lui-gc-titles">
            {label && <span className="lui-gc-label">{label}</span>}
            {sublabel && <span className="lui-gc-sublabel">{sublabel}</span>}
          </div>
          {icon && <span className="lui-gc-icon">{icon}</span>}
        </div>
      )}
      {children && <div className="lui-gc-chart">{children}</div>}
      {value !== undefined && (
        <div className="lui-gc-value">
          {value}
          {unit && <span className="lui-gc-unit">{unit}</span>}
        </div>
      )}
      {footer && <div className="lui-gc-footer">{footer}</div>}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* CardCarousel                                                        */
/* ------------------------------------------------------------------ */

export type CardCarouselEffect = "slide" | "fold" | "dust";

export interface CardCarouselProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /**
   * Overgang tussen de kaarten:
   * - `slide` schuift en verkleint de buren;
   * - `fold` buigt de buren in 3D naar achteren;
   * - `dust` laat de kaart uiteenvallen in gekleurde deeltjes, de buren zijn wolkjes.
   */
  effect?: CardCarouselEffect;
  /** Actieve kaart (gecontroleerd). */
  index?: number;
  /** Actieve kaart bij de start (ongecontroleerd). */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Na de laatste kaart terug naar de eerste. */
  loop?: boolean;
  /** Toon de knoppen en stippen onder de kaarten. */
  controls?: boolean;
  /** Breedte van één kaart. */
  cardWidth?: number | string;
  previousLabel?: string;
  nextLabel?: string;
  /** Label per stip; krijgt het nummer en het totaal. */
  dotLabel?: (nummer: number, totaal: number) => string;
}

/** Aantal verticale stroken waarin Fold een kaart opdeelt. */
export const FOLD_STROKEN = 12;
/** Hoeveel kaarten aan elke kant zichtbaar blijven. */
const ZICHTBAAR = 1;

/** Afstand van kaart i tot de actieve kaart; bij loop de kortste weg rond. */
export function cardOffset(i: number, actief: number, aantal: number, loop: boolean): number {
  let o = i - actief;
  if (loop && aantal > 2) {
    if (o > aantal / 2) o -= aantal;
    if (o < -aantal / 2) o += aantal;
  }
  return o;
}

/**
 * CardCarousel — grote kaarten naast elkaar, de actieve in het midden.
 * Bedienbaar met de knoppen, stippen, pijltjestoetsen, vegen of een klik op een buur.
 */
export const CardCarousel = React.forwardRef<HTMLDivElement, CardCarouselProps>(function CardCarousel(
  {
    effect = "slide",
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    loop = true,
    controls = true,
    cardWidth = 280,
    previousLabel = "Vorige kaart",
    nextLabel = "Volgende kaart",
    dotLabel = (nummer, totaal) => `Kaart ${nummer} van ${totaal}`,
    className,
    style,
    children,
    ...rest
  },
  ref
) {
  const kaarten = React.Children.toArray(children).filter(React.isValidElement);
  const aantal = kaarten.length;
  const [eigen, setEigen] = React.useState(defaultIndex);
  const actief = Math.min(Math.max(indexProp ?? eigen, 0), Math.max(aantal - 1, 0));

  const ganaar = React.useCallback(
    (doel: number) => {
      if (aantal === 0) return;
      const veilig = loop ? ((doel % aantal) + aantal) % aantal : Math.min(Math.max(doel, 0), aantal - 1);
      if (veilig === actief) return;
      if (indexProp === undefined) setEigen(veilig);
      onIndexChange?.(veilig);
    },
    [aantal, actief, indexProp, loop, onIndexChange]
  );

  // Kaarten die rond de lus springen, mogen niet zichtbaar over het podium schuiven.
  const vorigeOffsets = React.useRef<number[]>([]);
  const offsets = kaarten.map((_, i) => cardOffset(i, actief, aantal, loop));
  const sprongen = offsets.map((o, i) => {
    const voor = vorigeOffsets.current[i];
    return voor !== undefined && Math.abs(voor - o) > 1;
  });
  React.useEffect(() => {
    vorigeOffsets.current = offsets;
  });

  const podiumRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  useDust(effect === "dust", podiumRef, canvasRef, actief);

  // Vegen: een horizontale beweging van meer dan 40px wisselt van kaart.
  const veeg = React.useRef<{ x: number; y: number } | null>(null);
  const kanVorige = loop || actief > 0;
  const kanVolgende = loop || actief < aantal - 1;

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carrousel"
      data-effect={effect}
      className={cn("lui-cc", `lui-cc-${effect}`, className)}
      style={{ ...style, ["--lui-cc-w" as string]: typeof cardWidth === "number" ? `${cardWidth}px` : cardWidth } as React.CSSProperties}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          ganaar(actief - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          ganaar(actief + 1);
        }
      }}
      {...rest}
    >
      <div
        ref={podiumRef}
        className="lui-cc-stage"
        tabIndex={0}
        onPointerDown={(event) => {
          veeg.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const start = veeg.current;
          veeg.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) ganaar(dx < 0 ? actief + 1 : actief - 1);
        }}
        onPointerCancel={() => {
          veeg.current = null;
        }}
      >
        {effect === "dust" && <canvas ref={canvasRef} className="lui-cc-canvas" aria-hidden="true" />}
        {kaarten.map((kaart, i) => {
          const o = offsets[i];
          const afstand = Math.abs(o);
          const isActief = o === 0;
          const verborgen = afstand > ZICHTBAAR;
          return (
            <div
              key={kaart.key ?? i}
              role="group"
              aria-roledescription="kaart"
              aria-label={dotLabel(i + 1, aantal)}
              aria-hidden={isActief ? undefined : true}
              inert={isActief ? undefined : true}
              data-lui-cc-slide=""
              data-active={isActief ? "" : undefined}
              data-hidden={verborgen ? "" : undefined}
              data-jump={sprongen[i] ? "" : undefined}
              className="lui-cc-slide"
              style={
                {
                  ["--lui-cc-o" as string]: Math.max(-2, Math.min(2, o)),
                  ["--lui-cc-abs" as string]: Math.min(afstand, 2),
                  ["--lui-cc-bend" as string]: Math.min(afstand, 1),
                  zIndex: 10 - afstand,
                } as React.CSSProperties
              }
              onClick={isActief ? undefined : () => ganaar(i)}
            >
              <div className="lui-cc-face">{kaart}</div>
              {effect === "fold" && (
                <div className="lui-cc-strips" aria-hidden="true" inert>
                  {Array.from({ length: FOLD_STROKEN }, (_, s) => {
                    const u = ((s + 0.5) / FOLD_STROKEN) * 2 - 1;
                    // Elke strook is een smal venster op een volledige kopie van de kaart.
                    // Zo overlappen de vlakken niet, wat de 3D-sortering van de browser stoort.
                    return (
                      <div
                        key={s}
                        className="lui-cc-strip"
                        style={
                          {
                            ["--lui-cc-u" as string]: u.toFixed(3),
                            ["--lui-cc-depth" as string]: (1 - u * u).toFixed(3),
                            ["--lui-cc-s" as string]: s,
                          } as React.CSSProperties
                        }
                      >
                        <div className="lui-cc-strip-inner">
                          {kaart}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {controls && aantal > 1 && (
        <div className="lui-cc-controls">
          <Button variant="ghost" size="sm" aria-label={previousLabel} disabled={!kanVorige} onClick={() => ganaar(actief - 1)} icon={<Icon name="chevronLeft" size={16} />} />
          <div className="lui-cc-dots">
            {kaarten.map((_, i) => (
              <button
                key={i}
                type="button"
                className="lui-cc-dot"
                aria-label={dotLabel(i + 1, aantal)}
                aria-current={i === actief ? "true" : undefined}
                data-active={i === actief ? "" : undefined}
                onClick={() => ganaar(i)}
              />
            ))}
          </div>
          <Button variant="ghost" size="sm" aria-label={nextLabel} disabled={!kanVolgende} onClick={() => ganaar(actief + 1)} icon={<Icon name="chevronRight" size={16} />} />
        </div>
      )}
    </div>
  );
});

export interface CardCarouselItemProps extends React.HTMLAttributes<HTMLDivElement> {}

/** CardCarouselItem — één kaart in de CardCarousel. */
export const CardCarouselItem = React.forwardRef<HTMLDivElement, CardCarouselItemProps>(function CardCarouselItem(
  { className, ...rest },
  ref
) {
  return <div ref={ref} className={cn("lui-cc-item", className)} {...rest} />;
});

/* ------------------------------------------------------------------ */
/* Dust: deeltjes op een canvas                                        */
/* ------------------------------------------------------------------ */

interface Deeltje {
  /** Plaats op de kaart, 0..1. */
  x: number;
  y: number;
  /** Richting waarin het wegwaait. */
  dx: number;
  dy: number;
  r: number;
  fase: number;
  mix: number;
}

const DEELTJES = 320;
const DUUR = 750;

function maakDeeltjes(zaad: number): Deeltje[] {
  // Eenvoudige, voorspelbare ruis: elke kaart krijgt altijd dezelfde wolk.
  let s = zaad * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: DEELTJES }, () => {
    const hoek = rnd() * Math.PI * 2;
    return {
      x: rnd(),
      y: rnd(),
      dx: Math.cos(hoek),
      dy: Math.sin(hoek),
      r: 0.8 + rnd() * 1.8,
      fase: rnd() * Math.PI * 2,
      mix: rnd(),
    };
  });
}

const vloeiend = (t: number) => t * t * (3 - 2 * t);

function useDust(
  aan: boolean,
  podiumRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  actief: number
) {
  // Huidige stofwaarde per kaart; animeert naar 0 (actief) of 1 (wolk).
  const stof = React.useRef<number[]>([]);
  const doelActief = React.useRef(actief);
  doelActief.current = actief;

  React.useEffect(() => {
    if (!aan) return;
    const podium = podiumRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!podium || !canvas || !ctx) return;
    // Bij reduced motion geen deeltjes: de CSS laat de buren dan gewoon wegvallen.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const wolken: Deeltje[][] = [];
    let frame = 0;
    let zichtbaar = true;
    let vorige = performance.now();

    const teken = (nu: number) => {
      frame = 0;
      const stap = Math.min(nu - vorige, 64);
      vorige = nu;
      const slides = [...podium.querySelectorAll<HTMLElement>("[data-lui-cc-slide]")];
      const vlak = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(vlak.width * dpr) || canvas.height !== Math.round(vlak.height * dpr)) {
        canvas.width = Math.round(vlak.width * dpr);
        canvas.height = Math.round(vlak.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vlak.width, vlak.height);

      slides.forEach((slide, i) => {
        const doel = i === doelActief.current ? 0 : 1;
        const huidig = stof.current[i] ?? doel;
        const volgend = huidig + Math.sign(doel - huidig) * Math.min(Math.abs(doel - huidig), stap / DUUR);
        stof.current[i] = volgend;
        slide.style.setProperty("--lui-cc-dust", volgend.toFixed(3));
        if (slide.hasAttribute("data-hidden") || volgend <= 0) return;

        const kaart = slide.querySelector<HTMLElement>(".lui-cc-face") ?? slide;
        const r = kaart.getBoundingClientRect();
        const stijl = getComputedStyle(kaart.querySelector("[data-tone]") ?? kaart);
        const van = stijl.getPropertyValue("--lui-cc-from").trim() || stijl.color;
        const naar = stijl.getPropertyValue("--lui-cc-to").trim() || van;
        const wolk = (wolken[i] ??= maakDeeltjes(i + 1));
        const front = volgend * 1.25;
        const ruim = 0.26 * Math.min(r.width, r.height);

        for (const d of wolk) {
          const los = Math.min(Math.max((front - d.x) / 0.25, 0), 1);
          if (los <= 0) continue;
          const zacht = vloeiend(los);
          const zweef = Math.sin(nu / 900 + d.fase) * 5 * zacht;
          const x = r.left - vlak.left + d.x * r.width + d.dx * ruim * zacht * 0.5 + zweef;
          const y = r.top - vlak.top + d.y * r.height + d.dy * ruim * zacht * 0.35 + Math.cos(nu / 1100 + d.fase) * 4 * zacht;
          ctx.globalAlpha = 0.85 * zacht;
          ctx.fillStyle = d.mix < 0.5 ? van : naar;
          ctx.beginPath();
          ctx.arc(x, y, d.r * (1 - 0.3 * zacht + 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      if (zichtbaar) frame = requestAnimationFrame(teken);
    };

    const start = () => {
      if (!frame) {
        vorige = performance.now();
        frame = requestAnimationFrame(teken);
      }
    };
    start();

    // Buiten beeld: geen frames tekenen.
    const kijker =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([ingang]) => {
            zichtbaar = ingang?.isIntersecting ?? true;
            if (zichtbaar) start();
          });
    kijker?.observe(podium);

    return () => {
      cancelAnimationFrame(frame);
      kijker?.disconnect();
    };
  }, [aan, podiumRef, canvasRef]);
}
