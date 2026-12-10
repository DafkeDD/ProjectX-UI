"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <div ref={ref} className={cn("ui-drop grid [justify-items:center] gap-[14px] w-full max-w-[320px]", className)} data-state={live ? "live" : "locked"} {...rest}>
      <span className="inline-flex items-center gap-[6px] py-[4px] px-[10px] rounded-full border border-solid border-border bg-surface-2 text-text-2 text-[10.5px] font-bold tracking-[.08em] uppercase [.ui-drop[data-state='live']_&]:border-[color:var(--accent-soft)] [.ui-drop[data-state='live']_&]:bg-[color:var(--accent-soft)] [.ui-drop[data-state='live']_&]:text-[color:var(--accent-text)]" role="status">
        <span className="w-[6px] h-[6px] rounded-full bg-text-3 [.ui-drop[data-state='live']_&]:bg-green [.ui-drop[data-state='live']_&]:[animation:lui-drop-puls_1.4s_var(--ease)_infinite] motion-reduce:[animation:none]!" aria-hidden="true" />
        {live ? t.live : t.locked}
      </span>
      <Countdown to={to} variant="cards" showDays={false} onComplete={wordtLive} className="" />
      <div className="grid gap-[10px] w-full p-[10px] rounded-xl border border-solid border-border bg-surface shadow-sm">
        <div className="relative grid place-items-center aspect-[4/3] overflow-hidden rounded-lg bg-surface-2" role={live ? undefined : "img"} aria-label={live ? undefined : t.lockedMedia}>
          <div className="grid place-items-center w-full h-full [filter:blur(16px)_grayscale(.6)] [transform:scale(1.08)] [transition:filter_.7s_var(--ease-out),_transform_.7s_var(--ease-out)] [&>*]:max-w-full [&>*]:max-h-full [.ui-drop[data-state='live']_&]:[filter:none] [.ui-drop[data-state='live']_&]:[transform:none] motion-reduce:[transition:none]" aria-hidden={live ? undefined : true}>
            {media}
          </div>
          <span className="absolute grid place-items-center w-[54px] h-[54px] rounded-full bg-surface text-text shadow-md [transition:opacity_.45s_.35s_var(--ease),_transform_.45s_.35s_var(--ease)] [.ui-drop[data-state='live']_&]:opacity-[0] [.ui-drop[data-state='live']_&]:[transform:scale(.7)] motion-reduce:[transition:none]" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path className="[transition:transform_.35s_var(--ease-pop)] [transform-origin:16px_11px] [.ui-drop[data-state='live']_&]:[transform:translateY(-3px)_rotate(28deg)] motion-reduce:[transition:none]" d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className="grid grid-cols-[1fr_auto] items-baseline gap-y-0 gap-x-[10px] p-[0_4px_2px]">
          <span className="text-[14px] font-[650] text-text">{title}</span>
          {tag && <span className="text-[10px] font-bold tracking-[.08em] uppercase text-text-3">{tag}</span>}
          {subtitle && <span className="[grid-column:1_/_-1] text-[12px] text-text-3">{subtitle}</span>}
        </div>
      </div>
      {live ? (
        <button type="button" className="inline-flex items-center justify-center gap-[7px] w-full h-[40px] py-0 px-[16px] rounded-md border border-solid border-border bg-surface-2 text-text text-[13.5px] font-semibold cursor-pointer [transition:background_var(--dur),_color_var(--dur),_border-color_var(--dur),_transform_var(--dur-fast)] hover:bg-surface-3 active:[transform:scale(.98)] focus-visible:outline-none focus-visible:shadow-ring aria-pressed:text-[color:var(--accent-text)] aria-pressed:border-[color:var(--accent-soft)] aria-pressed:bg-[color:var(--accent-soft)] data-[kind=action]:bg-accent data-[kind=action]:border-accent data-[kind=action]:text-accent-fg data-[kind=action]:[animation:lui-drop-in_.5s_var(--ease-pop)] [&[data-kind='action']:hover]:bg-accent-hover motion-reduce:[animation:none]!" data-kind="action" onClick={onAction}>
          {t.action}
          <Icon name="arrowRight" size={15} />
        </button>
      ) : (
        <button
          type="button"
          className="inline-flex items-center justify-center gap-[7px] w-full h-[40px] py-0 px-[16px] rounded-md border border-solid border-border bg-surface-2 text-text text-[13.5px] font-semibold cursor-pointer [transition:background_var(--dur),_color_var(--dur),_border-color_var(--dur),_transform_var(--dur-fast)] hover:bg-surface-3 active:[transform:scale(.98)] focus-visible:outline-none focus-visible:shadow-ring aria-pressed:text-[color:var(--accent-text)] aria-pressed:border-[color:var(--accent-soft)] aria-pressed:bg-[color:var(--accent-soft)] data-[kind=action]:bg-accent data-[kind=action]:border-accent data-[kind=action]:text-accent-fg data-[kind=action]:[animation:lui-drop-in_.5s_var(--ease-pop)] [&[data-kind='action']:hover]:bg-accent-hover motion-reduce:[animation:none]!"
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
