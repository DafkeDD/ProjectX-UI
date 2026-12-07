"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-dps", className)}
      style={{
        ...style,
        ...(plek ? { ["--lui-dps-x" as string]: `${plek.x}px`, ["--lui-dps-w" as string]: `${plek.w}px` } : {}),
      }}
      {...rest}
    >
      {onPrevious && (
        <button type="button" className="lui-dps-arrow" aria-label={previousLabel} onClick={onPrevious}>
          <Icon name="chevronLeft" size={16} />
        </button>
      )}
      <div ref={lijst} className="lui-dps-list" role="radiogroup" aria-label={label} onKeyDown={toets}>
        {plek && <span className="lui-dps-indicator" aria-hidden="true" />}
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
              className="lui-dps-day"
              title={goedkoopst ? cheapestLabel : undefined}
              onClick={() => setHuidig(dag.value)}
            >
              <span className="lui-dps-label">{dag.label}</span>
              <span className="lui-dps-price">
                {leeg ? "—" : formatPrice(dag.price as number)}
                {goedkoopst && <span className="lui-sr-only">, {cheapestLabel}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {onNext && (
        <button type="button" className="lui-dps-arrow" aria-label={nextLabel} onClick={onNext}>
          <Icon name="chevronRight" size={16} />
        </button>
      )}
    </div>
  );
});
