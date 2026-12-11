"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface SizeFinderTexts {
  title: React.ReactNode;
  description: React.ReactNode;
  height: string;
  build: string;
  fit: string;
  builds: [string, string, string];
  fits: [string, string, string];
  yourSize: string;
  chest: string;
  length: string;
  /** Labels voor de balkjes borst en lengte: krap, normaal, ruim. */
  levels: [string, string, string];
  /** {size} wordt ingevuld. */
  submit: string;
}

export interface SizeFinderValue {
  height: number;
  /** 0 = smal, 1 = normaal, 2 = breed */
  build: 0 | 1 | 2;
  /** 0 = aansluitend, 1 = normaal, 2 = ruim */
  fit: 0 | 1 | 2;
}

export interface SizeFinderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "onSubmit"> {
  defaultValue?: Partial<SizeFinderValue>;
  /** Maten op de wijzerplaat, van klein naar groot. */
  sizes?: string[];
  min?: number;
  max?: number;
  unit?: string;
  onChange?: (size: string, value: SizeFinderValue) => void;
  /** Toont de knop onderaan. */
  onSubmit?: (size: string, value: SizeFinderValue) => void;
  texts?: Partial<SizeFinderTexts>;
}

const TEKST: SizeFinderTexts = {
  title: "Vind je maat",
  description: "Drie vragen, één maat.",
  height: "Lengte",
  build: "Bouw",
  fit: "Pasvorm",
  builds: ["Smal", "Normaal", "Breed"],
  fits: ["Aansluitend", "Normaal", "Ruim"],
  yourSize: "Jouw maat",
  chest: "Borst",
  length: "Lengte",
  levels: ["Krap", "Normaal", "Ruim"],
  submit: "Bekijk in {size}",
};

/** Kiest een maat uit lengte, bouw en pasvorm. */
export function berekenMaat(v: SizeFinderValue, aantal: number, min: number, max: number) {
  return Math.min(aantal - 1, Math.max(0, Math.round(maatScore(v, aantal, min, max))));
}

function maatScore(v: SizeFinderValue, aantal: number, min: number, max: number) {
  const basis = ((v.height - min) / Math.max(1, max - min)) * (aantal - 1);
  return basis + (v.build - 1) * 0.9 + (v.fit - 1) * 0.6;
}

function Keuze({ label, opties, waarde, kies }: { label: string; opties: string[]; waarde: number; kies: (i: 0 | 1 | 2) => void }) {
  const knoppen = React.useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div className="lui-sizefinder-field">
      <span className="lui-sizefinder-fieldlabel">{label}</span>
      <div
        className="lui-sizefinder-seg"
        role="radiogroup"
        aria-label={label}
        onKeyDown={(e) => {
          const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const n = ((waarde + d + opties.length) % opties.length) as 0 | 1 | 2;
          kies(n);
          knoppen.current[n]?.focus();
        }}
      >
        <span className="lui-sizefinder-thumb" style={{ transform: `translateX(${waarde * 100}%)`, width: `calc((100% - 6px) / ${opties.length})` }} aria-hidden="true" />
        {opties.map((o, i) => (
          <button
            key={o}
            ref={(el) => {
              knoppen.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={waarde === i}
            tabIndex={waarde === i ? 0 : -1}
            className="lui-sizefinder-option"
            data-active={waarde === i ? "" : undefined}
            onClick={() => kies(i as 0 | 1 | 2)}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * SizeFinder — maatzoeker: lengte, bouw en pasvorm bepalen de maat. De wijzer draait mee
 * naar de juiste maat op de wijzerplaat en de grote letter wisselt zacht.
 */
export const SizeFinder = React.forwardRef<HTMLDivElement, SizeFinderProps>(function SizeFinder(
  { defaultValue, sizes = ["XS", "S", "M", "L", "XL", "XXL"], min = 150, max = 200, unit = "cm", onChange, onSubmit, texts, className, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const id = React.useId();
  const [v, setV] = React.useState<SizeFinderValue>({ height: 172, build: 1, fit: 1, ...defaultValue });
  const index = berekenMaat(v, sizes.length, min, max);
  const maat = sizes[index];

  const eerste = React.useRef(true);
  React.useEffect(() => {
    if (eerste.current) {
      eerste.current = false;
      return;
    }
    onChange?.(maat, v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maat, v]);

  // Wijzerplaat: maten verdeeld over een boog van -120° tot 120° (0° = boven).
  const hoek = (i: number) => -120 + (240 / Math.max(1, sizes.length - 1)) * i;
  // Borst volgt de gekozen pasvorm; lengte zegt of je tussen twee maten valt.
  const borst = v.fit;
  const over = maatScore(v, sizes.length, min, max) - index;
  const lengte = (over > 0.2 ? 0 : over < -0.2 ? 2 : 1) as 0 | 1 | 2;
  const balk = (n: 0 | 1 | 2) => `${30 + n * 30}%`;

  return (
    <div ref={ref} className={cn("lui-sizefinder", className)} {...rest}>
      <div className="lui-sizefinder-form">
        <div>
          <h3 className="lui-sizefinder-title">{t.title}</h3>
          <p className="lui-sizefinder-desc">{t.description}</p>
        </div>
        <div className="lui-sizefinder-field">
          <label className="lui-sizefinder-fieldlabel" htmlFor={id + "-h"}>
            {t.height}
            <output className="lui-sizefinder-height" htmlFor={id + "-h"}>
              {v.height} <small>{unit}</small>
            </output>
          </label>
          <input
            id={id + "-h"}
            className="lui-sizefinder-range"
            type="range"
            min={min}
            max={max}
            value={v.height}
            style={{ "--lui-pct": `${((v.height - min) / (max - min)) * 100}%` } as React.CSSProperties}
            onChange={(e) => setV((o) => ({ ...o, height: Number(e.target.value) }))}
          />
        </div>
        <Keuze label={t.build} opties={t.builds} waarde={v.build} kies={(b) => setV((o) => ({ ...o, build: b }))} />
        <Keuze label={t.fit} opties={t.fits} waarde={v.fit} kies={(f) => setV((o) => ({ ...o, fit: f }))} />
      </div>

      <div className="lui-sizefinder-side">
        <div className="lui-sizefinder-dial" role="img" aria-label={`${t.yourSize}: ${maat}`}>
          {sizes.map((s, i) => (
            <span
              key={s}
              className="lui-sizefinder-tick"
              data-active={i === index ? "" : undefined}
              style={{ transform: `rotate(${hoek(i)}deg) translateY(calc(var(--lui-dial) / -2 + 22px)) rotate(${-hoek(i)}deg)` }}
              aria-hidden="true"
            >
              {s}
            </span>
          ))}
          <span className="lui-sizefinder-hand" style={{ transform: `rotate(${hoek(index)}deg)` }} aria-hidden="true">
            <span />
          </span>
          <span className="lui-sizefinder-center" aria-hidden="true">
            <span key={maat} className="lui-sizefinder-size">{maat}</span>
            <span className="lui-sizefinder-caption">{t.yourSize}</span>
          </span>
        </div>
        <dl className="lui-sizefinder-bars">
          {([[t.chest, borst], [t.length, lengte]] as const).map(([naam, n]) => (
            <div key={naam} className="lui-sizefinder-bar">
              <dt>{naam}</dt>
              <dd>{t.levels[n]}</dd>
              <span className="lui-sizefinder-track" aria-hidden="true">
                <span style={{ width: balk(n) }} />
              </span>
            </div>
          ))}
        </dl>
        <span className="lui-sr-only" aria-live="polite">{`${t.yourSize}: ${maat}`}</span>
        {onSubmit ? (
          <button type="button" className="lui-sizefinder-submit" onClick={() => onSubmit(maat, v)}>
            {t.submit.replace("{size}", maat)}
          </button>
        ) : null}
      </div>
    </div>
  );
});
