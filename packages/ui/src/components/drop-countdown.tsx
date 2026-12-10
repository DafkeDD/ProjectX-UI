"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { Countdown } from "./countdown";

export interface DropCountdownTexts {
  locked: React.ReactNode;
  live: React.ReactNode;
  notify: React.ReactNode;
  notified: React.ReactNode;
  action: React.ReactNode;
  /** Naam van de vergrendelde afbeelding voor schermlezers. */
  lockedMedia: string;
}

export interface DropCountdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Moment waarop de drop opengaat. */
  to: Date | string | number;
  /** Productnaam. */
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Afbeelding of illustratie van het product. */
  media?: React.ReactNode;
  /** Klein label rechts, bv. "Beperkt". */
  tag?: React.ReactNode;
  /** Gecontroleerd live of niet; standaard volgt het de klok. */
  live?: boolean;
  onLive?: () => void;
  onNotify?: (on: boolean) => void;
  onAction?: () => void;
  texts?: Partial<DropCountdownTexts>;
}

const TEKST: DropCountdownTexts = {
  locked: "Vergrendeld",
  live: "Nu live",
  notify: "Laat me iets weten",
  notified: "We laten het je weten",
  action: "Shop de drop",
  lockedMedia: "Product nog verborgen",
};

/**
 * DropCountdown — afteller voor een productdrop. Tot nul is het product wazig en op slot;
 * dan gaat het slot open, wordt het beeld scherp en verandert de knop.
 */
export const DropCountdown = React.forwardRef<HTMLDivElement, DropCountdownProps>(function DropCountdown(
  { to, title, subtitle, media, tag, live: liveProp, onLive, onNotify, onAction, texts, className, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const doel = React.useMemo(() => new Date(to).getTime(), [to]);
  const [klokLive, setKlokLive] = React.useState(false);
  const [melden, setMelden] = React.useState(false);
  React.useEffect(() => setKlokLive(doel <= Date.now()), [doel]);
  const live = liveProp ?? klokLive;

  const wordtLive = React.useCallback(() => {
    setKlokLive(true);
    onLive?.();
  }, [onLive]);

  return (
    <div ref={ref} className={cn("lui-drop", className)} data-state={live ? "live" : "locked"} {...rest}>
      <span className="lui-drop-badge" role="status">
        <span className="lui-drop-badge-dot" aria-hidden="true" />
        {live ? t.live : t.locked}
      </span>
      <Countdown to={to} variant="cards" showDays={false} onComplete={wordtLive} className="lui-drop-clock" />
      <div className="lui-drop-product">
        <div className="lui-drop-media" role={live ? undefined : "img"} aria-label={live ? undefined : t.lockedMedia}>
          <div className="lui-drop-media-inner" aria-hidden={live ? undefined : true}>
            {media}
          </div>
          <span className="lui-drop-lock" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path className="lui-drop-shackle" d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className="lui-drop-info">
          <span className="lui-drop-title">{title}</span>
          {tag && <span className="lui-drop-tag">{tag}</span>}
          {subtitle && <span className="lui-drop-sub">{subtitle}</span>}
        </div>
      </div>
      {live ? (
        <button type="button" className="lui-drop-btn" data-kind="action" onClick={onAction}>
          {t.action}
          <Icon name="arrowRight" size={15} />
        </button>
      ) : (
        <button
          type="button"
          className="lui-drop-btn"
          data-kind="notify"
          aria-pressed={melden}
          onClick={() => {
            setMelden(!melden);
            onNotify?.(!melden);
          }}
        >
          <Icon name={melden ? "check" : "bell"} size={15} />
          {melden ? t.notified : t.notify}
        </button>
      )}
    </div>
  );
});
