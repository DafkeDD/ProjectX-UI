"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div className="grid gap-[8px]">
      <span className="flex items-baseline justify-between text-[12.5px] font-semibold text-text-2">{label}</span>
      <div
        className="relative grid [grid-auto-flow:column] [grid-auto-columns:1fr] p-[3px] rounded-md bg-surface-2"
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
        <span className="absolute top-[3px] bottom-[3px] left-[3px] rounded-[calc(var(--r-md)_-_3px)] bg-surface shadow-sm [transition:transform_.35s_cubic-bezier(.3,_1.4,_.5,_1)] motion-reduce:[transition:none]" style={{ transform: `translateX(${waarde * 100}%)`, width: `calc((100% - 6px) / ${opties.length})` }} aria-hidden="true" />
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
            className="relative h-[32px] py-0 px-[6px] border-0 rounded-[calc(var(--r-md)_-_3px)] bg-transparent text-text-3 text-[12.5px] font-medium cursor-pointer [transition:color_var(--dur)] data-[active]:text-text data-[active]:font-semibold focus-visible:outline-none focus-visible:shadow-ring"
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
    <div ref={ref} className={cn("[--lui-dial:220px] grid grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)] gap-[22px] w-full max-w-[640px] p-[20px] rounded-xl bg-surface border border-solid border-border shadow-sm max-[560px]:grid-cols-[1fr] max-[560px]:[--lui-dial:200px]", className)} {...rest}>
      <div className="grid [align-content:start] gap-[18px]">
        <div>
          <h3 className="m-0 text-[19px] font-bold text-text tracking-[-.01em]">{t.title}</h3>
          <p className="m-[2px_0_0] text-[12.5px] text-text-3">{t.description}</p>
        </div>
        <div className="grid gap-[8px]">
          <label className="flex items-baseline justify-between text-[12.5px] font-semibold text-text-2" htmlFor={id + "-h"}>
            {t.height}
            <output className="text-[17px] font-bold text-text tabular-nums [&_small]:text-[11px] [&_small]:font-medium [&_small]:text-text-3" htmlFor={id + "-h"}>
              {v.height} <small>{unit}</small>
            </output>
          </label>
          <input
            id={id + "-h"}
            className="[--lui-pct:50%] w-full h-[22px] m-0 bg-transparent cursor-pointer [appearance:none] [-webkit-appearance:none] [&::-webkit-slider-runnable-track]:h-[6px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,_var(--accent)_var(--lui-pct),_var(--surface-3)_var(--lui-pct))] [&::-moz-range-track]:h-[6px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-surface-3 [&::-moz-range-progress]:h-[6px] [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-accent [&::-webkit-slider-thumb]:[-webkit-appearance:none] [&::-webkit-slider-thumb]:w-[20px] [&::-webkit-slider-thumb]:h-[20px] [&::-webkit-slider-thumb]:mt-[-7px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:border-[2px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:[transition:transform_var(--dur-fast)] [&::-moz-range-thumb]:w-[16px] [&::-moz-range-thumb]:h-[16px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:border-[2px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-accent active:[&::-webkit-slider-thumb]:[transform:scale(1.15)] focus-visible:outline-none focus-visible:[&::-webkit-slider-thumb]:shadow-ring"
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

      <div className="grid [justify-items:center] [align-content:start] gap-[16px]">
        <div className="relative grid place-items-center w-[var(--lui-dial)] h-[var(--lui-dial)] rounded-full bg-surface-2 border border-solid border-border" role="img" aria-label={`${t.yourSize}: ${maat}`}>
          {sizes.map((s, i) => (
            <span
              key={s}
              className="absolute grid place-items-center w-[30px] h-[20px] m-auto inset-0 text-[11px] font-semibold text-text-3 [transition:color_var(--dur)] data-[active]:text-text"
              data-active={i === index ? "" : undefined}
              style={{ transform: `rotate(${hoek(i)}deg) translateY(calc(var(--lui-dial) / -2 + 22px)) rotate(${-hoek(i)}deg)` }}
              aria-hidden="true"
            >
              {s}
            </span>
          ))}
          <span className="absolute inset-0 [transition:transform_.6s_cubic-bezier(.3,_1.35,_.5,_1)] pointer-events-none [&>span]:absolute [&>span]:left-[50%] [&>span]:top-[-6px] [&>span]:w-[12px] [&>span]:h-[12px] [&>span]:ml-[-6px] [&>span]:rounded-full [&>span]:bg-accent [&>span]:border-[2px] [&>span]:border-solid [&>span]:border-surface motion-reduce:[transition:none]" style={{ transform: `rotate(${hoek(index)}deg)` }} aria-hidden="true">
            <span />
          </span>
          <span className="grid [justify-items:center] gap-[2px]" aria-hidden="true">
            <span key={maat} className="text-[56px] font-[800] leading-[1] text-text tracking-[-.02em] [animation:lui-sizefinder-wissel_.38s_var(--ease-out)] motion-reduce:[animation:none]">{maat}</span>
            <span className="text-[10.5px] font-semibold tracking-[.08em] uppercase text-text-3">{t.yourSize}</span>
          </span>
        </div>
        <dl className="grid gap-[10px] w-full m-0">
          {([[t.chest, borst], [t.length, lengte]] as const).map(([naam, n]) => (
            <div key={naam} className="grid grid-cols-[1fr_auto] gap-[5px] text-[12px] [&_dt]:text-text-2 [&_dd]:m-0 [&_dd]:text-text [&_dd]:font-semibold">
              <dt>{naam}</dt>
              <dd>{t.levels[n]}</dd>
              <span className="[grid-column:1_/_-1] h-[4px] rounded-full bg-surface-3 overflow-hidden [&>span]:block [&>span]:h-full [&>span]:rounded-[inherit] [&>span]:bg-accent [&>span]:[transition:width_.4s_var(--ease-out)] motion-reduce:[&>span]:[transition:none]" aria-hidden="true">
                <span style={{ width: balk(n) }} />
              </span>
            </div>
          ))}
        </dl>
        <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" aria-live="polite">{`${t.yourSize}: ${maat}`}</span>
        {onSubmit ? (
          <button type="button" className="w-full h-[40px] border-0 rounded-md bg-accent text-accent-fg text-[14px] font-semibold cursor-pointer [transition:background_var(--dur-fast)] hover:bg-accent-hover focus-visible:outline-none focus-visible:shadow-ring" onClick={() => onSubmit(maat, v)}>
            {t.submit.replace("{size}", maat)}
          </button>
        ) : null}
      </div>
    </div>
  );
});
