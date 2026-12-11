"use client";
import * as React from "react";
import { cn } from "./tw";
import { useCountUp } from "./count-up";

export interface BalanceCardTexts {
  label: React.ReactNode;
  low: React.ReactNode;
  charging: React.ReactNode;
  draining: React.ReactNode;
  ok: React.ReactNode;
  full: React.ReactNode;
}

export interface BalanceCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Huidig saldo. */
  balance: number;
  /** Saldo dat als "vol" telt. */
  max?: number;
  currency?: string;
  locale?: string;
  /** Naam bovenaan de kaart. */
  brand?: React.ReactNode;
  /** Laatste vier cijfers van de kaart. */
  last4?: string;
  /** Onder dit deel (0–1) kleurt de kaart rood. */
  low?: number;
  /** Toont de statusregel met balkje onder de kaart. */
  status?: boolean;
  texts?: Partial<BalanceCardTexts>;
}

const TEKST: BalanceCardTexts = {
  label: "Saldo",
  low: "Bijna leeg",
  charging: "Laadt op",
  draining: "Loopt leeg",
  ok: "Opgeladen",
  full: "Volledig opgeladen",
};

/**
 * BalanceCard — betaalkaart die vol- en leegloopt als een batterij. Effen kleuren:
 * rood als het saldo bijna op is, oranje halfvol, groen vol. Bij een storting flitst er een bliksem.
 */
export const BalanceCard = React.forwardRef<HTMLDivElement, BalanceCardProps>(function BalanceCard(
  { balance, max = 2500, currency = "EUR", locale = "nl-BE", brand = "ProjectX", last4 = "2390", low = 0.15, status = true, texts, className, style, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const niveau = Math.max(0, Math.min(1, balance / max));
  const procent = Math.round(niveau * 100);
  const toon = niveau < low ? "low" : niveau < 0.5 ? "mid" : "high";
  const getoond = useCountUp(balance, { duration: 1100 });
  const geld = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);

  // Richting van de laatste wijziging: opladen of leeglopen, even zichtbaar.
  const vorige = React.useRef(balance);
  const [trend, setTrend] = React.useState<"up" | "down" | null>(null);
  React.useEffect(() => {
    if (balance === vorige.current) return;
    setTrend(balance > vorige.current ? "up" : "down");
    vorige.current = balance;
    const timer = window.setTimeout(() => setTrend(null), 1600);
    return () => window.clearTimeout(timer);
  }, [balance]);

  const statusTekst = trend === "up" ? t.charging : trend === "down" ? t.draining : toon === "low" ? t.low : procent >= 98 ? t.full : t.ok;

  return (
    <div
      ref={ref}
      className={cn("ui-bcard [--lui-bcard-c:var(--green)] grid gap-[12px] w-full max-w-[340px] data-[tone=mid]:[--lui-bcard-c:var(--amber)] data-[tone=low]:[--lui-bcard-c:var(--red)]", className)}
      data-tone={toon}
      data-trend={trend ?? undefined}
      style={{ ...style, ["--lui-bcard-level" as string]: `${procent}%` }}
      {...rest}
    >
      <div className="relative grid grid-rows-[auto_auto_1fr_auto] gap-[10px] aspect-[1.586] py-[18px] px-[20px] overflow-hidden isolate rounded-xl border border-solid border-border bg-surface-2 text-text shadow-md [transition:border-color_var(--dur-slow)] [.ui-bcard[data-tone='low']_&]:[border-color:color-mix(in_oklab,_var(--red)_45%,_var(--border))]">
        <div className="absolute inset-[auto_0_0] z-[-1] h-[var(--lui-bcard-level)] bg-[color:color-mix(in_oklab,_var(--lui-bcard-c)_30%,_var(--surface-2))] [transition:height_1.1s_var(--ease-out),_background_var(--dur-slow)]" aria-hidden="true">
          <svg className="absolute left-0 bottom-full w-[200%] h-[10px] mb-[-1px] [fill:color-mix(in_oklab,_var(--lui-bcard-c)_30%,_var(--surface-2))] [animation:lui-bcard-golf_3.2s_linear_infinite] [transition:fill_var(--dur-slow)] motion-reduce:[animation:none]!" viewBox="0 0 120 10" preserveAspectRatio="none">
            <path d="M0 5 Q15 0 30 5 T60 5 T90 5 T120 5 V10 H0 Z" />
          </svg>
        </div>
        {trend === "up" && (
          <svg className="absolute top-0 left-[46%] z-[0] w-[34px] h-full [fill:var(--lui-bcard-c)] [animation:lui-bcard-flits_.9s_steps(1,_end)_forwards] motion-reduce:hidden" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M24 0 L12 42 L22 44 L8 100 L32 36 L21 34 L30 0 Z" />
          </svg>
        )}
        <div className="flex justify-between items-center">
          <span className="text-[13px] font-[750] tracking-[.14em] uppercase">{brand}</span>
          <span className="inline-flex items-center gap-[6px] text-[11px] font-[650] text-text-2 tabular-nums" aria-hidden="true">
            <span className="relative w-[24px] h-[12px] p-[1.5px] border-[1.5px] border-solid border-text-3 rounded-[3px] after:content-[''] after:absolute after:top-[2.5px] after:right-[-4px] after:w-[2px] after:h-[4px] after:rounded-[0_1px_1px_0] after:bg-text-3">
              <span className="block h-full w-[var(--lui-bcard-level)] rounded-[1px] bg-[color:var(--lui-bcard-c)] [transition:width_1.1s_var(--ease-out)] [.ui-bcard[data-tone='low']_&]:[animation:lui-bcard-knipper_1s_steps(2,_start)_infinite] motion-reduce:[animation:none]!" />
            </span>
            {procent}%
          </span>
        </div>
        <span className="w-[34px] h-[26px] rounded-[6px] bg-amber opacity-[.75]" aria-hidden="true" />
        <div className="grid [align-content:end] gap-[2px]">
          <span className="text-[10.5px] font-[650] tracking-[.08em] uppercase text-text-2">{t.label}</span>
          <span className="text-[26px] font-[750] tracking-[-.01em] tabular-nums" aria-hidden="true">
            {geld.format(getoond)}
          </span>
          <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">{geld.format(balance)}</span>
        </div>
        <span className="text-[12px] tracking-[.12em] text-text-2 tabular-nums" aria-hidden="true">
          •••• {last4}
        </span>
      </div>
      {status && (
        <div className="grid gap-[7px] [justify-items:center]" role="status">
          <span className="text-[11px] font-bold tracking-[.1em] uppercase text-[color:var(--lui-bcard-c)]">
            {statusTekst} · {procent}%
          </span>
          <span className="w-full h-[5px] rounded-full bg-surface-3 overflow-hidden" aria-hidden="true">
            <span className="block h-full w-[var(--lui-bcard-level)] rounded-[inherit] bg-[color:var(--lui-bcard-c)] [transition:width_1.1s_var(--ease-out),_background_var(--dur-slow)]" />
          </span>
        </div>
      )}
    </div>
  );
});
