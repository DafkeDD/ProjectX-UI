"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface RenderRingTexts {
  preparing: string;
  rendering: string;
  paused: string;
  frames: (done: string, total: string) => string;
  fps: (n: string) => string;
  left: (s: number | null) => string;
  pause: string;
  resume: string;
  ready: string;
  exported: string;
  play: string;
}

const STANDAARD: RenderRingTexts = {
  preparing: "Voorbereiden",
  rendering: "Renderen",
  paused: "Gepauzeerd",
  frames: (d, t) => `${d} van ${t} frames`,
  fps: (n) => `${n} fps`,
  left: (s) => (s === null ? "— over" : `${s} s over`),
  pause: "Pauzeren",
  resume: "Verdergaan",
  ready: "Klaar",
  exported: "Geëxporteerd · zonet",
  play: "Film afspelen",
};

export interface RenderRingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  /** Aantal klare frames. */
  value: number;
  /** Totaal aantal frames. */
  total: number;
  /** Korte stap onder het percentage, bv. "Scène 04 · Ray tracing". */
  stage?: React.ReactNode;
  fps?: number;
  /** Seconden te gaan; null = onbekend. */
  secondsLeft?: number | null;
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Extra info als het klaar is, bv. "4K HDR · 1:00". */
  doneInfo?: React.ReactNode;
  onPlay?: () => void;
  locale?: string;
  texts?: Partial<RenderRingTexts>;
}

/**
 * RenderRing — kaart voor een lange taak (renderen, exporteren): een ring vult zich met het
 * percentage in het midden, onderaan fps en resterende tijd. Bij 100 % wordt de ring een
 * vinkje en verschijnt een knop om het resultaat te openen.
 */
export const RenderRing = React.forwardRef<HTMLDivElement, RenderRingProps>(function RenderRing(
  { title, value, total, stage, fps, secondsLeft = null, paused = false, onPausedChange, doneInfo, onPlay, locale = "nl-BE", texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const deel = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  const pct = Math.floor(deel * 100);
  const klaar = deel >= 1;
  const getal = (n: number, d = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
  const R = 52;
  const omtrek = 2 * Math.PI * R;
  const hoek = deel * 2 * Math.PI - Math.PI / 2;
  const status = klaar ? t.ready : paused ? t.paused : value === 0 ? t.preparing : t.rendering;

  return (
    <div ref={ref} className={cn("[--lui-rr:var(--accent)] grid gap-[14px] w-full max-w-[300px] p-[16px] rounded-xl border border-solid border-border bg-surface text-text data-[state=paused]:[--lui-rr:var(--amber)] data-[state=done]:[--lui-rr:var(--green)]", className)} data-state={klaar ? "done" : paused ? "paused" : "running"} {...rest}>
      <div className="flex items-center gap-[10px]">
        <span className="grid place-items-center w-[32px] h-[32px] flex-none rounded-md bg-surface-2 text-text-2" aria-hidden="true"><Icon name="video" size={16} /></span>
        <div className="grid flex-1 min-w-0 [&_strong]:text-[14px] [&_span]:text-[11.5px] [&_span]:text-text-3 [&_span]:whitespace-nowrap [&_span]:overflow-hidden [&_span]:text-ellipsis [&_span]:tabular-nums">
          <strong>{title}</strong>
          <span>{klaar ? (doneInfo ?? t.ready) : `${status} · ${t.frames(getal(value), getal(total))}`}</span>
        </div>
        {!klaar && onPausedChange ? (
          <button type="button" className="grid place-items-center w-[30px] h-[30px] flex-none border-0 rounded-full bg-surface-2 text-text-2 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={paused ? t.resume : t.pause} onClick={() => onPausedChange(!paused)}>
            <Icon name={paused ? "play" : "pause"} size={14} />
          </button>
        ) : null}
      </div>

      <div className="relative [justify-self:center] w-[150px] h-[150px] [&_svg]:w-full [&_svg]:h-full [&_svg]:[transform:rotate(0deg)]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={typeof title === "string" ? title : undefined}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="[fill:none] stroke-surface-3 [stroke-width:7]" cx="60" cy="60" r={R} />
          <circle className="[fill:none] [stroke:var(--lui-rr)] [stroke-width:7] [stroke-linecap:round] [transform:rotate(-90deg)] [transform-origin:60px_60px] [transition:stroke-dashoffset_.4s_var(--ease-out),_stroke_var(--dur)] motion-reduce:[transition:none]" cx="60" cy="60" r={R} strokeDasharray={omtrek} strokeDashoffset={omtrek * (1 - deel)} />
          {!klaar && deel > 0 ? <circle className="fill-surface [stroke:var(--lui-rr)] [stroke-width:3] [transition:cx_.4s_var(--ease-out),_cy_.4s_var(--ease-out)] motion-reduce:[transition:none]" cx={60 + R * Math.cos(hoek)} cy={60 + R * Math.sin(hoek)} r="4.5" /> : null}
        </svg>
        <div className="absolute inset-0 grid place-items-center [align-content:center] gap-[2px] text-center">
          {klaar ? (
            <span className="grid place-items-center w-[52px] h-[52px] rounded-full bg-green text-[color:#fff] [animation:lui-renderring-pop_.45s_var(--ease-pop)] motion-reduce:[animation:none]"><Icon name="check" size={22} /></span>
          ) : (
            <>
              <span className="text-[34px] font-bold leading-[1] tabular-nums [&_small]:text-[14px] [&_small]:font-semibold [&_small]:text-text-3 [&_small]:ml-[1px]">{pct}<small>%</small></span>
              <span className="max-w-[110px] text-[11px] text-text-3">{stage ?? status}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-[10px] min-h-[30px] text-[12px] text-text-3 tabular-nums">
        {klaar ? (
          <>
            <span>{t.exported}</span>
            {onPlay ? <button type="button" className="focus-visible:outline-none focus-visible:shadow-ring inline-flex items-center gap-[6px] h-[30px] py-0 px-[12px] rounded-full border border-solid border-border bg-surface text-text text-[12.5px] font-semibold cursor-pointer hover:bg-surface-2" onClick={onPlay}><Icon name="play" size={12} /> {t.play}</button> : null}
          </>
        ) : (
          <>
            <span>{t.fps(getal(fps ?? 0, 1))}</span>
            <span>{t.left(paused ? null : secondsLeft)}</span>
          </>
        )}
      </div>
    </div>
  );
});
