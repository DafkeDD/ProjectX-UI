"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_CARTSTEP: Record<string, string> = {
  "accent": "[--lui-cartstep-tone:var(--accent)]",
  "green": "[--lui-cartstep-tone:var(--green)]",
  "neutral": "[--lui-cartstep-tone:var(--text)]",
  "main": "flex-1 flex items-center h-full rounded-full text-sm font-semibold [animation:lui-cartstep-morph_var(--dur-slow)_var(--ease-pop)] justify-center gap-[8px] py-0 px-[18px] cursor-pointer bg-surface text-text border border-solid border-border shadow-sm [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-cartstep[data-state='added']_&]:bg-[color:var(--lui-cartstep-tone)] [.ui-cartstep[data-state='added']_&]:text-text-inv [.ui-cartstep[data-state='added']_&]:border-transparent disabled:opacity-[.55] disabled:cursor-default",
  "bar": "flex-1 flex items-center h-full rounded-full text-sm font-semibold [animation:lui-cartstep-morph_var(--dur-slow)_var(--ease-pop)] justify-between p-[4px] bg-surface-2 border border-solid border-border shadow-xs",
  "btn": "focus-visible:outline-none focus-visible:shadow-ring grid place-items-center flex-none w-[36px] h-[36px] p-0 border-0 rounded-full cursor-pointer bg-transparent text-text-2 [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text active:[transform:scale(.9)] disabled:opacity-[.4] disabled:cursor-default",
  "plus": "bg-[color:var(--lui-cartstep-tone)] text-text-inv hover:bg-[color:color-mix(in_srgb,_var(--lui-cartstep-tone)_85%,_var(--text))] hover:text-text-inv",
  "value": "tabular-nums whitespace-nowrap",
  "num": "inline-block [animation:lui-cartstep-num_var(--dur-slow)_var(--ease-pop)]",
  "total": "text-text-2 font-[550]",
  "pop": "absolute right-[12px] top-[-4px] pointer-events-none text-[12px] font-bold text-[color:var(--lui-cartstep-tone)] [animation:lui-cartstep-pop_.7s_var(--ease-out)_forwards] motion-reduce:hidden",
};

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
        const binnen = (document.activeElement as HTMLElement | null)?.closest(".ui-cartstep") != null;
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
      className={cn("ui-cartstep [--lui-cartstep-tone:var(--amber)] relative inline-flex w-[220px] h-[46px] motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_CARTSTEP[String(tone)] ?? ""}`, className)}
      data-state={stepper ? "open" : aantal > 0 ? "added" : "idle"}
      {...rest}
    >
      {stepper ? (
        <div className="flex-1 flex items-center h-full rounded-full text-sm font-semibold [animation:lui-cartstep-morph_var(--dur-slow)_var(--ease-pop)] justify-between p-[4px] bg-surface-2 border border-solid border-border shadow-xs">
          <button type="button" className="focus-visible:outline-none focus-visible:shadow-ring grid place-items-center flex-none w-[36px] h-[36px] p-0 border-0 rounded-full cursor-pointer bg-transparent text-text-2 [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text active:[transform:scale(.9)] disabled:opacity-[.4] disabled:cursor-default" aria-label={t.decrease} onClick={() => zet(aantal - 1)} disabled={disabled}>
            <Icon name="minus" size={16} />
          </button>
          <span className="tabular-nums whitespace-nowrap" aria-live="polite">
            <span key={aantal} className="inline-block [animation:lui-cartstep-num_var(--dur-slow)_var(--ease-pop)]">{aantal}</span>
            {price != null && <span className="text-text-2 font-[550]"> · {geld(price * aantal)}</span>}
          </span>
          <button
            ref={plusRef}
            type="button"
            className="focus-visible:outline-none focus-visible:shadow-ring grid place-items-center flex-none w-[36px] h-[36px] p-0 border-0 rounded-full cursor-pointer [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] active:[transform:scale(.9)] disabled:opacity-[.4] disabled:cursor-default bg-[color:var(--lui-cartstep-tone)] text-text-inv hover:bg-[color:color-mix(in_srgb,_var(--lui-cartstep-tone)_85%,_var(--text))] hover:text-text-inv"
            aria-label={t.increase}
            onClick={() => zet(aantal + 1)}
            disabled={disabled || aantal >= max}
          >
            <Icon name="plus" size={16} />
          </button>
        </div>
      ) : (
        <button ref={hoofdRef} type="button" className="flex-1 flex items-center h-full rounded-full text-sm font-semibold [animation:lui-cartstep-morph_var(--dur-slow)_var(--ease-pop)] justify-center gap-[8px] py-0 px-[18px] cursor-pointer bg-surface text-text border border-solid border-border shadow-sm [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-cartstep[data-state='added']_&]:bg-[color:var(--lui-cartstep-tone)] [.ui-cartstep[data-state='added']_&]:text-text-inv [.ui-cartstep[data-state='added']_&]:border-transparent disabled:opacity-[.55] disabled:cursor-default" onClick={hoofdKlik} disabled={disabled}>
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
        <span key={id} className="absolute right-[12px] top-[-4px] pointer-events-none text-[12px] font-bold text-[color:var(--lui-cartstep-tone)] [animation:lui-cartstep-pop_.7s_var(--ease-out)_forwards] motion-reduce:hidden" aria-hidden="true">+1</span>
      ))}
    </div>
  );
});
