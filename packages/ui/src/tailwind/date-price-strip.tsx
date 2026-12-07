"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface DatePriceItem {
  value: string;
  /** Bv. "vr 18". */
  label: React.ReactNode;
  /** Laagste prijs die dag; `null` = geen vluchten (de dag is dan niet te kiezen). */
  price: number | null;
}

export interface DatePriceStripProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  items: DatePriceItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Opmaak van een prijs (standaard euro zonder decimalen). */
  formatPrice?: (price: number) => string;
  /** Markeert de goedkoopste dag (standaard aan). */
  highlightCheapest?: boolean;
  /** Pijlen links en rechts om een vorige of volgende reeks dagen te laden. */
  onPrevious?: () => void;
  onNext?: () => void;
  previousLabel?: string;
  nextLabel?: string;
  /** Tekst bij de goedkoopste dag, voor schermlezers en als titel. */
  cheapestLabel?: string;
  "aria-label"?: string;
}

const euro = (n: number) => `€ ${new Intl.NumberFormat("nl-BE", { maximumFractionDigits: 0 }).format(n)}`;

/**
 * DatePriceStrip — strook met dagen en de laagste prijs per dag. De gekozen dag krijgt een pil
 * die meeschuift; de goedkoopste dag valt op. Pijltoetsen wisselen van dag.
 */
export const DatePriceStrip = React.forwardRef<HTMLDivElement, DatePriceStripProps>(function DatePriceStrip(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    formatPrice = euro,
    highlightCheapest = true,
    onPrevious,
    onNext,
    previousLabel = "Vorige dagen",
    nextLabel = "Volgende dagen",
    cheapestLabel = "laagste prijs",
    "aria-label": label = "Vertrekdatum",
    className,
    style,
    ...rest
  },
  ref
) {
  const eerste = items.find((d) => d.price !== null)?.value ?? "";
  const [huidig, setHuidig] = useControllableState<string>({ value, defaultValue: defaultValue ?? eerste, onChange: onValueChange });
  const lijst = React.useRef<HTMLDivElement>(null);
  const [plek, setPlek] = React.useState<{ x: number; w: number } | null>(null);

  const prijzen = items.map((d) => d.price).filter((p): p is number => p !== null);
  const laagste = prijzen.length ? Math.min(...prijzen) : null;

  React.useLayoutEffect(() => {
    const el = lijst.current;
    if (!el) return;
    const meet = () => {
      const actief = el.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
      setPlek(actief ? { x: actief.offsetLeft, w: actief.offsetWidth } : null);
    };
    meet();
    if (typeof ResizeObserver === "undefined") return;
    const kijker = new ResizeObserver(meet);
    kijker.observe(el);
    return () => kijker.disconnect();
  }, [huidig, items]);

  const kiesbaar = items.filter((d) => d.price !== null);
  const tabWaarde = kiesbaar.some((d) => d.value === huidig) ? huidig : kiesbaar[0]?.value;

  const toets = (event: React.KeyboardEvent) => {
    const stap = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const rand = event.key === "Home" ? 0 : event.key === "End" ? kiesbaar.length - 1 : null;
    if (stap === undefined && rand === null) return;
    event.preventDefault();
    const i = kiesbaar.findIndex((d) => d.value === tabWaarde);
    const volgende = rand ?? Math.min(kiesbaar.length - 1, Math.max(0, i + (stap ?? 0)));
    const doel = kiesbaar[volgende];
    if (!doel) return;
    setHuidig(doel.value);
    const knoppen = lijst.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [];
    [...knoppen].find((knop) => knop.dataset.value === doel.value)?.focus();
  };

  return (
    <div
      ref={ref}
      className={cn("[--lui-dps-x:0px] [--lui-dps-w:0px] flex items-center gap-[4px] w-full min-w-0 p-[6px] bg-surface border border-solid border-border rounded-full shadow-sm", className)}
      style={{
        ...style,
        ...(plek ? { ["--lui-dps-x" as string]: `${plek.x}px`, ["--lui-dps-w" as string]: `${plek.w}px` } : {}),
      }}
      {...rest}
    >
      {onPrevious && (
        <button type="button" className="flex-none grid place-items-center w-[36px] h-[36px] p-0 border border-solid border-border rounded-full bg-surface text-text-2 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={previousLabel} onClick={onPrevious}>
          <Icon name="chevronLeft" size={16} />
        </button>
      )}
      <div ref={lijst} className="relative flex-1 min-w-0 flex gap-[2px] overflow-x-auto [scrollbar-width:none] [scroll-snap-type:x_proximity] [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label={label} onKeyDown={toets}>
        {plek && <span className="absolute z-[0] top-0 bottom-0 left-[var(--lui-dps-x)] w-[var(--lui-dps-w)] rounded-full bg-accent pointer-events-none [transition:left_var(--dur-slow)_var(--ease-out),_width_var(--dur-slow)_var(--ease-out)] motion-reduce:[transition:none]" aria-hidden="true" />}
        {items.map((dag) => {
          const gekozen = dag.value === huidig;
          const goedkoopst = highlightCheapest && laagste !== null && dag.price === laagste;
          const leeg = dag.price === null;
          return (
            <button
              key={dag.value}
              type="button"
              role="radio"
              aria-checked={gekozen}
              aria-disabled={leeg || undefined}
              disabled={leeg}
              tabIndex={dag.value === tabWaarde ? 0 : -1}
              data-value={dag.value}
              data-cheapest={goedkoopst ? "" : undefined}
              className="ui-dps-day relative z-[1] [flex:1_0_84px] [scroll-snap-align:center] flex flex-col items-center gap-[2px] py-[9px] px-[10px] border-0 rounded-full bg-transparent cursor-pointer text-text-2 [transition:color_var(--dur)_var(--ease),_background_var(--dur)_var(--ease)] [&:hover:not([aria-checked='true']):not(:disabled)]:bg-surface-3 [&:hover:not([aria-checked='true']):not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default disabled:opacity-[.5] aria-checked:text-accent-fg data-[cheapest]:before:content-[''] data-[cheapest]:before:absolute data-[cheapest]:before:top-[5px] data-[cheapest]:before:left-[50%] data-[cheapest]:before:[translate:-50%_0] data-[cheapest]:before:w-[5px] data-[cheapest]:before:h-[5px] data-[cheapest]:before:rounded-full data-[cheapest]:before:bg-green [&[data-cheapest][aria-checked='true']]:before:bg-accent-fg motion-reduce:[transition:none]"
              title={goedkoopst ? cheapestLabel : undefined}
              onClick={() => setHuidig(dag.value)}
            >
              <span className="text-[11px] font-[650] tracking-[.06em] uppercase">{dag.label}</span>
              <span className="text-[15px] font-bold tabular-nums text-text [transition:color_var(--dur)_var(--ease)] [.ui-dps-day[aria-checked='true']_&]:text-accent-fg [.ui-dps-day[data-cheapest]:not([aria-checked='true'])_&]:text-green motion-reduce:[transition:none]">
                {leeg ? "—" : formatPrice(dag.price as number)}
                {goedkoopst && <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">, {cheapestLabel}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {onNext && (
        <button type="button" className="flex-none grid place-items-center w-[36px] h-[36px] p-0 border border-solid border-border rounded-full bg-surface text-text-2 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={nextLabel} onClick={onNext}>
          <Icon name="chevronRight" size={16} />
        </button>
      )}
    </div>
  );
});
