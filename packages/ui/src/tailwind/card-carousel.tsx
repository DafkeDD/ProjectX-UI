"use client";
import * as React from "react";
import { cn } from "./tw";
import { Button } from "./button";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_GC: Record<string, string> = {
  "amber": "[--lui-cc-from:color-mix(in_srgb,_var(--amber)_85%,_white)] [--lui-cc-to:color-mix(in_srgb,_var(--red)_70%,_var(--amber))]",
  "blue": "[--lui-cc-from:color-mix(in_srgb,_var(--blue)_70%,_white)] [--lui-cc-to:color-mix(in_srgb,_var(--blue)_75%,_var(--violet))]",
  "green": "[--lui-cc-from:color-mix(in_srgb,_var(--green)_75%,_white)] [--lui-cc-to:color-mix(in_srgb,_var(--green)_60%,_var(--blue))]",
  "violet": "[--lui-cc-from:color-mix(in_srgb,_var(--violet)_70%,_white)] [--lui-cc-to:color-mix(in_srgb,_var(--violet)_70%,_var(--blue))]",
  "red": "[--lui-cc-from:color-mix(in_srgb,_var(--red)_65%,_white)] [--lui-cc-to:color-mix(in_srgb,_var(--red)_75%,_var(--violet))]",
  "head": "flex items-start justify-between gap-[10px]",
  "titles": "flex flex-col gap-[2px] min-w-0",
  "label": "text-md font-[650] tracking-[-.01em]",
  "sublabel": "text-sm opacity-[.8]",
  "icon": "grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-[color:color-mix(in_srgb,_white_22%,_transparent)]",
  "chart": "flex-1 min-h-0 flex items-end [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-full [&_svg]:block",
  "value": "flex items-baseline gap-[4px] text-[52px] font-bold tracking-[-.04em] leading-[1] tabular-nums",
  "unit": "text-[20px] font-semibold tracking-[0] opacity-[.85]",
  "footer": "text-sm opacity-[.85]",
};

const KLASSEN_CC_2: Record<string, string> = {
  "stage": "relative grid place-items-center p-[28px_0_40px] mb-[-22px] overflow-hidden [perspective:1100px] [touch-action:pan-y] select-none outline-none rounded-xl focus-visible:shadow-ring",
  "slide": "[grid-area:1_/_1] relative w-[var(--lui-cc-w)] max-w-[74%] [transform-style:preserve-3d] [transform:translateX(calc(var(--lui-cc-o)_*_78%))_scale(calc(1_-_var(--lui-cc-abs)_*_.16))] opacity-[calc(1_-_var(--lui-cc-abs)_*_.3)] [transition:transform_650ms_var(--ease-out),_opacity_650ms_var(--ease-out),_--lui-cc-bend_450ms_var(--ease-out)] cursor-pointer data-[active]:[cursor:auto] data-[hidden]:opacity-[0] data-[hidden]:pointer-events-none data-[jump]:[transition:opacity_650ms_var(--ease-out)] [.ui-cc-fold_&]:[transform:translateX(calc(var(--lui-cc-o)_*_70%))_translateZ(calc(var(--lui-cc-abs)_*_-60px))_rotateY(calc(var(--lui-cc-o)_*_-20deg))] [.ui-cc-fold_&]:opacity-[1] [.ui-cc-fold_&]:data-[hidden]:invisible [.ui-cc-fold_&]:[container-type:inline-size] [.ui-cc-dust_&]:[--lui-cc-dust:1] [.ui-cc-dust_&]:data-[active]:[--lui-cc-dust:0] motion-reduce:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:data-[jump]:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:[.ui-cc-fold_&]:[transform:translateX(calc(var(--lui-cc-o)_*_70%))_scale(.9)]",
  "face": "ui-cc-face relative [.ui-cc-fold_&]:opacity-[calc(1_-_round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1))] [.ui-cc-dust_&]:[mask-image:linear-gradient(90deg,_transparent_calc(var(--lui-cc-dust)_*_125%_-_25%),_black_calc(var(--lui-cc-dust)_*_125%))] motion-reduce:[.ui-cc-fold_&]:opacity-[1]",
  "item": "block",
  "strips": "absolute inset-0 pointer-events-none [transform-style:preserve-3d] motion-reduce:hidden before:content-[''] before:absolute before:inset-0 before:[border-radius:var(--lui-cc-radius,var(--r-2xl))] before:[box-shadow:var(--lui-cc-shadow,var(--sh-lg))] before:[opacity:calc(round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1)_*_clamp(0,_1_-_var(--lui-cc-bend)_*_2,_1))]",
  "strip": "absolute top-0 bottom-0 left-[calc(var(--lui-cc-s)_*_100cqw_/_12_-_1px)] w-[calc(100cqw_/_12_+_2px)] overflow-hidden [--lui-cc-t:max(calc(var(--lui-cc-bend)_*_.8),_.0001)] opacity-[round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1)] [transform:translateX(calc((sin(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))_/_(2_*_var(--lui-cc-t))_-_var(--lui-cc-u)_/_2)_*_100cqw))_translateZ(calc((cos(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))_-_1)_/_(2_*_var(--lui-cc-t))_*_100cqw))_rotateY(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))] [filter:brightness(calc(1_-_var(--lui-cc-bend)_*_(.14_+_(1_-_var(--lui-cc-depth))_*_.14)))]",
  "strip-inner": "w-[100cqw] ml-[calc(1px_-_var(--lui-cc-s)_*_100cqw_/_12)]",
  "canvas": "absolute inset-0 w-full h-full pointer-events-none z-[5]",
  "controls": "flex items-center justify-center gap-[10px] mt-[10px]",
  "dots": "flex items-center gap-[7px]",
  "dot": "w-[7px] h-[7px] p-0 border-0 cursor-pointer rounded-full bg-border-strong [transition:width_var(--dur)_var(--ease),_background_var(--dur)_var(--ease)] hover:bg-text-3 data-[active]:w-[18px] data-[active]:bg-accent focus-visible:outline-none focus-visible:shadow-ring",
  "fold": "ui-cc-fold",
  "dust": "ui-cc-dust",
};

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
    <div ref={ref} data-tone={tone} className={cn("[--lui-cc-from:var(--accent)] [--lui-cc-to:color-mix(in_srgb,_var(--accent)_55%,_var(--violet))] relative flex flex-col gap-[10px] aspect-[4/5] p-[20px_20px_18px] rounded-2xl overflow-hidden text-[color:white] [background:radial-gradient(120%_80%_at_0%_0%,_color-mix(in_srgb,_white_24%,_transparent),_transparent_60%),_linear-gradient(155deg,_var(--lui-cc-from),_var(--lui-cc-to))] shadow-lg", `${KLASSEN_GC[String(tone)] ?? ""}`, className)} {...rest}>
      {(label || sublabel || icon) && (
        <div className="flex items-start justify-between gap-[10px]">
          <div className="flex flex-col gap-[2px] min-w-0">
            {label && <span className="text-md font-[650] tracking-[-.01em]">{label}</span>}
            {sublabel && <span className="text-sm opacity-[.8]">{sublabel}</span>}
          </div>
          {icon && <span className="grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-[color:color-mix(in_srgb,_white_22%,_transparent)]">{icon}</span>}
        </div>
      )}
      {children && <div className="flex-1 min-h-0 flex items-end [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-full [&_svg]:block">{children}</div>}
      {value !== undefined && (
        <div className="flex items-baseline gap-[4px] text-[52px] font-bold tracking-[-.04em] leading-[1] tabular-nums">
          {value}
          {unit && <span className="text-[20px] font-semibold tracking-[0] opacity-[.85]">{unit}</span>}
        </div>
      )}
      {footer && <div className="text-sm opacity-[.85]">{footer}</div>}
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
      className={cn("relative w-full min-w-0", `${KLASSEN_CC_2[String(effect)] ?? ""}`, className)}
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
        className="relative grid place-items-center p-[28px_0_40px] mb-[-22px] overflow-hidden [perspective:1100px] [touch-action:pan-y] select-none outline-none rounded-xl focus-visible:shadow-ring"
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
        {effect === "dust" && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-[5]" aria-hidden="true" />}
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
              className="[grid-area:1_/_1] relative w-[var(--lui-cc-w)] max-w-[74%] [transform-style:preserve-3d] [transform:translateX(calc(var(--lui-cc-o)_*_78%))_scale(calc(1_-_var(--lui-cc-abs)_*_.16))] opacity-[calc(1_-_var(--lui-cc-abs)_*_.3)] [transition:transform_650ms_var(--ease-out),_opacity_650ms_var(--ease-out),_--lui-cc-bend_450ms_var(--ease-out)] cursor-pointer data-[active]:[cursor:auto] data-[hidden]:opacity-[0] data-[hidden]:pointer-events-none data-[jump]:[transition:opacity_650ms_var(--ease-out)] [.ui-cc-fold_&]:[transform:translateX(calc(var(--lui-cc-o)_*_70%))_translateZ(calc(var(--lui-cc-abs)_*_-60px))_rotateY(calc(var(--lui-cc-o)_*_-20deg))] [.ui-cc-fold_&]:opacity-[1] [.ui-cc-fold_&]:data-[hidden]:invisible [.ui-cc-fold_&]:[container-type:inline-size] [.ui-cc-dust_&]:[--lui-cc-dust:1] [.ui-cc-dust_&]:data-[active]:[--lui-cc-dust:0] motion-reduce:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:data-[jump]:[transition:opacity_var(--dur)_var(--ease)] motion-reduce:[.ui-cc-fold_&]:[transform:translateX(calc(var(--lui-cc-o)_*_70%))_scale(.9)]"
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
              <div className="ui-cc-face relative [.ui-cc-fold_&]:opacity-[calc(1_-_round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1))] [.ui-cc-dust_&]:[mask-image:linear-gradient(90deg,_transparent_calc(var(--lui-cc-dust)_*_125%_-_25%),_black_calc(var(--lui-cc-dust)_*_125%))] motion-reduce:[.ui-cc-fold_&]:opacity-[1]">{kaart}</div>
              {effect === "fold" && (
                <div className="absolute inset-0 pointer-events-none [transform-style:preserve-3d] motion-reduce:hidden before:content-[''] before:absolute before:inset-0 before:[border-radius:var(--lui-cc-radius,var(--r-2xl))] before:[box-shadow:var(--lui-cc-shadow,var(--sh-lg))] before:[opacity:calc(round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1)_*_clamp(0,_1_-_var(--lui-cc-bend)_*_2,_1))]" aria-hidden="true" inert>
                  {Array.from({ length: FOLD_STROKEN }, (_, s) => {
                    const u = ((s + 0.5) / FOLD_STROKEN) * 2 - 1;
                    // Elke strook is een smal venster op een volledige kopie van de kaart.
                    // Zo overlappen de vlakken niet, wat de 3D-sortering van de browser stoort.
                    return (
                      <div
                        key={s}
                        className="absolute top-0 bottom-0 left-[calc(var(--lui-cc-s)_*_100cqw_/_12_-_1px)] w-[calc(100cqw_/_12_+_2px)] overflow-hidden [--lui-cc-t:max(calc(var(--lui-cc-bend)_*_.8),_.0001)] opacity-[round(up,_max(var(--lui-cc-bend)_-_.04,_0),_1)] [transform:translateX(calc((sin(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))_/_(2_*_var(--lui-cc-t))_-_var(--lui-cc-u)_/_2)_*_100cqw))_translateZ(calc((cos(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))_-_1)_/_(2_*_var(--lui-cc-t))_*_100cqw))_rotateY(calc(var(--lui-cc-u)_*_var(--lui-cc-t)_*_1rad))] [filter:brightness(calc(1_-_var(--lui-cc-bend)_*_(.14_+_(1_-_var(--lui-cc-depth))_*_.14)))]"
                        style={
                          {
                            ["--lui-cc-u" as string]: u.toFixed(3),
                            ["--lui-cc-depth" as string]: (1 - u * u).toFixed(3),
                            ["--lui-cc-s" as string]: s,
                          } as React.CSSProperties
                        }
                      >
                        <div className="w-[100cqw] ml-[calc(1px_-_var(--lui-cc-s)_*_100cqw_/_12)]">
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
        <div className="flex items-center justify-center gap-[10px] mt-[10px]">
          <Button variant="ghost" size="sm" aria-label={previousLabel} disabled={!kanVorige} onClick={() => ganaar(actief - 1)} icon={<Icon name="chevronLeft" size={16} />} />
          <div className="flex items-center gap-[7px]">
            {kaarten.map((_, i) => (
              <button
                key={i}
                type="button"
                className="w-[7px] h-[7px] p-0 border-0 cursor-pointer rounded-full bg-border-strong [transition:width_var(--dur)_var(--ease),_background_var(--dur)_var(--ease)] hover:bg-text-3 data-[active]:w-[18px] data-[active]:bg-accent focus-visible:outline-none focus-visible:shadow-ring"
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
  return <div ref={ref} className={cn("block", className)} {...rest} />;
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

        const kaart = slide.querySelector<HTMLElement>(".ui-cc-face") ?? slide;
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
