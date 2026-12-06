"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface CartStepperTexts {
  /** Krijgt de geformatteerde prijs mee (of niets zonder `price`). */
  add: (price?: string) => React.ReactNode;
  /** Krijgt het aantal mee. */
  inBag: (count: number) => React.ReactNode;
  increase: string;
  decrease: string;
}

const NL: CartStepperTexts = {
  add: (price) => (price ? `In het mandje · ${price}` : "In het mandje"),
  inBag: (count) => `${count} in je mandje`,
  increase: "Eén meer",
  decrease: "Eén minder",
};

export interface CartStepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Aantal in het mandje; laat weg voor een eigen telling. */
  count?: number;
  defaultCount?: number;
  onCountChange?: (count: number) => void;
  /** Prijs per stuk; het totaal staat in de stepper. */
  price?: number;
  currency?: string;
  locale?: string;
  /** Hoogste aantal. */
  max?: number;
  /** Na zoveel ms zonder klikken klapt de stepper dicht tot een bevestiging; 0 = nooit. */
  settleAfter?: number;
  tone?: "amber" | "accent" | "green" | "neutral";
  texts?: Partial<CartStepperTexts>;
  disabled?: boolean;
}

/**
 * CartStepper — "In het mandje" wordt een stepper met − en +, met het totaal in het midden.
 * Elke + toont een kleine "+1". Even niets doen en hij klapt dicht tot "3 in je mandje".
 */
export const CartStepper = React.forwardRef<HTMLDivElement, CartStepperProps>(function CartStepper(
  {
    count,
    defaultCount = 0,
    onCountChange,
    price,
    currency = "EUR",
    locale = "nl-BE",
    max = 99,
    settleAfter = 2200,
    tone = "amber",
    texts: textsProp,
    disabled,
    className,
    ...rest
  },
  ref
) {
  const t = { ...NL, ...textsProp };
  const [aantal, setAantal] = useControllableState<number>({ value: count, defaultValue: defaultCount, onChange: onCountChange });
  const [open, setOpen] = React.useState(false);
  const [pops, setPops] = React.useState<number[]>([]);
  const timer = React.useRef<number | undefined>(undefined);
  const plusRef = React.useRef<HTMLButtonElement>(null);
  const hoofdRef = React.useRef<HTMLButtonElement>(null);
  const focusNa = React.useRef<"plus" | "hoofd" | null>(null);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (focusNa.current === "plus") plusRef.current?.focus();
    if (focusNa.current === "hoofd") hoofdRef.current?.focus();
    focusNa.current = null;
  });

  const geld = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
  const stepper = open && aantal > 0;

  function wachten() {
    window.clearTimeout(timer.current);
    if (settleAfter > 0) {
      timer.current = window.setTimeout(() => {
        // Focus mee naar de bevestiging, anders valt hij weg met de verdwenen knop.
        const binnen = (document.activeElement as HTMLElement | null)?.closest(".lui-cartstep") != null;
        if (binnen) focusNa.current = "hoofd";
        setOpen(false);
      }, settleAfter);
    }
  }

  function zet(next: number) {
    const n = Math.max(0, Math.min(max, next));
    if (n > aantal) {
      const id = Date.now() + Math.random();
      setPops((p) => [...p, id]);
      window.setTimeout(() => setPops((p) => p.filter((x) => x !== id)), 700);
    }
    setAantal(n);
    if (n === 0) {
      window.clearTimeout(timer.current);
      focusNa.current = "hoofd";
      setOpen(false);
    } else wachten();
  }

  function hoofdKlik() {
    focusNa.current = "plus";
    setOpen(true);
    if (aantal === 0) zet(1);
    else wachten();
  }

  return (
    <div
      ref={ref}
      className={cn("lui-cartstep", `lui-cartstep-${tone}`, className)}
      data-state={stepper ? "open" : aantal > 0 ? "added" : "idle"}
      {...rest}
    >
      {stepper ? (
        <div className="lui-cartstep-bar">
          <button type="button" className="lui-cartstep-btn" aria-label={t.decrease} onClick={() => zet(aantal - 1)} disabled={disabled}>
            <Icon name="minus" size={16} />
          </button>
          <span className="lui-cartstep-value" aria-live="polite">
            <span key={aantal} className="lui-cartstep-num">{aantal}</span>
            {price != null && <span className="lui-cartstep-total"> · {geld(price * aantal)}</span>}
          </span>
          <button
            ref={plusRef}
            type="button"
            className="lui-cartstep-btn lui-cartstep-plus"
            aria-label={t.increase}
            onClick={() => zet(aantal + 1)}
            disabled={disabled || aantal >= max}
          >
            <Icon name="plus" size={16} />
          </button>
        </div>
      ) : (
        <button ref={hoofdRef} type="button" className="lui-cartstep-main" onClick={hoofdKlik} disabled={disabled}>
          {aantal > 0 ? (
            <>
              <Icon name="check" size={16} />
              {t.inBag(aantal)}
            </>
          ) : (
            <>
              <Icon name="bag" size={16} />
              {t.add(price != null ? geld(price) : undefined)}
            </>
          )}
        </button>
      )}
      {pops.map((id) => (
        <span key={id} className="lui-cartstep-pop" aria-hidden="true">+1</span>
      ))}
    </div>
  );
});
