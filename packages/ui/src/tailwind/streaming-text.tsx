"use client";
import * as React from "react";
import { cn } from "./tw";

export interface StreamingTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** De volledige tekst; wordt geleidelijk onthuld. */
  text: string;
  /** Tekens per seconde. */
  speed?: number;
  /** Meteen alles tonen, bv. bij een bericht uit de geschiedenis. */
  instant?: boolean;
  /** Knipperend streepje achter de tekst zolang er nog bij komt. */
  cursor?: boolean;
  /** Per woord onthullen in plaats van per teken; rustiger om te lezen. */
  byWord?: boolean;
  /** Aangeroepen zodra alles getoond is. */
  onDone?: () => void;
  /** Rendert een ander element, bv. "p". */
  as?: React.ElementType;
}

/**
 * StreamingText — tekst die binnenkomt terwijl je kijkt. Groeit de `text`
 * aan (zoals bij een stream), dan loopt hij gewoon door; wordt hij vervangen,
 * dan begint hij opnieuw.
 */
export const StreamingText = React.forwardRef<HTMLSpanElement, StreamingTextProps>(
  function StreamingText(
    { text, speed = 90, instant, cursor = true, byWord, onDone, as: Comp = "span", className, ...rest },
    ref
  ) {
    const [aantal, setAantal] = React.useState(instant ? text.length : 0);
    const melden = React.useRef(onDone);
    melden.current = onDone;

    /* Bij een volledig nieuwe tekst opnieuw beginnen; bij aangroeien doorlopen. */
    const vorige = React.useRef(text);
    if (!text.startsWith(vorige.current.slice(0, aantal))) {
      vorige.current = text;
      if (aantal !== 0) setAantal(0);
    }
    vorige.current = text;

    const stukken = React.useMemo(
      () => (byWord ? text.split(/(\s+)/) : Array.from(text)),
      [text, byWord]
    );

    React.useEffect(() => {
      if (instant) {
        setAantal(stukken.length);
        return;
      }
      if (aantal >= stukken.length) {
        melden.current?.();
        return;
      }
      const interval = 1000 / Math.max(speed, 1) / (byWord ? 0.2 : 1);
      const timer = window.setTimeout(() => setAantal((n) => Math.min(n + 1, stukken.length)), interval);
      return () => window.clearTimeout(timer);
    }, [aantal, stukken.length, speed, instant, byWord]);

    const zichtbaar = React.useMemo(() => stukken.slice(0, aantal).join(""), [stukken, aantal]);
    const bezig = aantal < stukken.length;

    return (
      <Comp
        ref={ref}
        className={cn("whitespace-pre-wrap", className)}
        aria-live="polite"
        aria-busy={bezig || undefined}
        {...rest}
      >
        {zichtbaar}
        {cursor && bezig && <span className="inline-block w-[2px] h-[1em] ms-[2px] [vertical-align:text-bottom] bg-accent [animation:lui-caret_1s_steps(1)_infinite] motion-reduce:[animation:none]" aria-hidden="true" />}
      </Comp>
    );
  }
);

export interface ThinkingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Nog bezig: kopje glinstert en de tijd loopt. */
  active?: boolean;
  title?: React.ReactNode;
  /** De redenering zelf; blijft ingeklapt tot je hem opent. */
  children?: React.ReactNode;
  /** Open of dicht van buitenaf sturen. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Aantal seconden dat getoond wordt zodra het klaar is. */
  seconds?: number;
  /** De tijd zelf bijhouden zolang active aanstaat. */
  timer?: boolean;
}

/**
 * Thinking — inklapbaar blok voor het redeneren van een model: een kopje dat
 * glinstert terwijl het bezig is, en daarna hoe lang het duurde.
 */
export const Thinking = React.forwardRef<HTMLDivElement, ThinkingProps>(function Thinking(
  { active, title, children, open, defaultOpen, onOpenChange, seconds, timer = true, className, ...rest },
  ref
) {
  const [intern, setIntern] = React.useState(defaultOpen ?? false);
  const uitgeklapt = open ?? intern;
  const zetOpen = (waarde: boolean) => {
    if (open === undefined) setIntern(waarde);
    onOpenChange?.(waarde);
  };

  const [verlopen, setVerlopen] = React.useState(0);
  React.useEffect(() => {
    if (!active || !timer) return;
    const start = Date.now();
    const tik = window.setInterval(() => setVerlopen(Math.round((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(tik);
  }, [active, timer]);

  const duur = seconds ?? (verlopen || undefined);
  const kop =
    title ??
    (active
      ? `Aan het denken${duur ? ` · ${duur}s` : "…"}`
      : duur
        ? `Nagedacht in ${duur} seconde${duur === 1 ? "" : "n"}`
        : "Redenering");

  return (
    <div
      ref={ref}
      className={cn("ui-thinking border border-solid border-border rounded-sm bg-surface-2 overflow-hidden", active && "ui-thinking-active", className)}
      data-open={uitgeklapt ? "" : undefined}
      {...rest}
    >
      <button
        type="button"
        className="flex items-center justify-between gap-[10px] w-full py-[9px] px-[12px] border-0 bg-transparent text-sm text-text-2 text-start cursor-pointer disabled:cursor-default [&:hover:not(:disabled)]:bg-surface-3 focus-visible:outline-none focus-visible:shadow-ring"
        onClick={() => zetOpen(!uitgeklapt)}
        aria-expanded={uitgeklapt}
        disabled={!children}
      >
        <span className="font-semibold [.ui-thinking-active_&]:bg-[linear-gradient(90deg,_var(--text-3)_30%,_var(--text)_50%,_var(--text-3)_70%)] [.ui-thinking-active_&]:[background-size:220%_100%] [.ui-thinking-active_&]:[-webkit-background-clip:text] [.ui-thinking-active_&]:[background-clip:text] [.ui-thinking-active_&]:text-transparent [.ui-thinking-active_&]:[animation:lui-thinking-shine_2.1s_linear_infinite] motion-reduce:[.ui-thinking-active_&]:[animation:none] motion-reduce:[.ui-thinking-active_&]:text-text motion-reduce:[.ui-thinking-active_&]:[-webkit-text-fill-color:currentColor]">{kop}</span>
        {children && <span className="flex-none w-[7px] h-[7px] border-r-[1.6px] border-r-current border-b-[1.6px] border-solid border-b-current [transform:rotate(45deg)_translate(-1px,_-1px)] [transition:transform_var(--dur-fast)] [.ui-thinking[data-open]_&]:[transform:rotate(225deg)_translate(-1px,_-1px)]" aria-hidden="true" />}
      </button>
      {uitgeklapt && children && <div className="p-[2px_12px_12px] border-t border-solid border-t-border text-[13px] leading-[1.6] text-text-3 whitespace-pre-wrap">{children}</div>}
    </div>
  );
});
