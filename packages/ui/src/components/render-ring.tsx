"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div ref={ref} className={cn("lui-renderring", className)} data-state={klaar ? "done" : paused ? "paused" : "running"} {...rest}>
      <div className="lui-renderring-head">
        <span className="lui-renderring-icon" aria-hidden="true"><Icon name="video" size={16} /></span>
        <div className="lui-renderring-title">
          <strong>{title}</strong>
          <span>{klaar ? (doneInfo ?? t.ready) : `${status} · ${t.frames(getal(value), getal(total))}`}</span>
        </div>
        {!klaar && onPausedChange ? (
          <button type="button" className="lui-renderring-pause" aria-label={paused ? t.resume : t.pause} onClick={() => onPausedChange(!paused)}>
            <Icon name={paused ? "play" : "pause"} size={14} />
          </button>
        ) : null}
      </div>

      <div className="lui-renderring-ring" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={typeof title === "string" ? title : undefined}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle className="lui-renderring-track" cx="60" cy="60" r={R} />
          <circle className="lui-renderring-bar" cx="60" cy="60" r={R} strokeDasharray={omtrek} strokeDashoffset={omtrek * (1 - deel)} />
          {!klaar && deel > 0 ? <circle className="lui-renderring-head-dot" cx={60 + R * Math.cos(hoek)} cy={60 + R * Math.sin(hoek)} r="4.5" /> : null}
        </svg>
        <div className="lui-renderring-center">
          {klaar ? (
            <span className="lui-renderring-check"><Icon name="check" size={22} /></span>
          ) : (
            <>
              <span className="lui-renderring-pct">{pct}<small>%</small></span>
              <span className="lui-renderring-stage">{stage ?? status}</span>
            </>
          )}
        </div>
      </div>

      <div className="lui-renderring-foot">
        {klaar ? (
          <>
            <span>{t.exported}</span>
            {onPlay ? <button type="button" className="lui-renderring-play" onClick={onPlay}><Icon name="play" size={12} /> {t.play}</button> : null}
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
