"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useCountUp } from "../lib/count-up";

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
      className={cn("lui-bcard", className)}
      data-tone={toon}
      data-trend={trend ?? undefined}
      style={{ ...style, ["--lui-bcard-level" as string]: `${procent}%` }}
      {...rest}
    >
      <div className="lui-bcard-card">
        <div className="lui-bcard-liquid" aria-hidden="true">
          <svg className="lui-bcard-wave" viewBox="0 0 120 10" preserveAspectRatio="none">
            <path d="M0 5 Q15 0 30 5 T60 5 T90 5 T120 5 V10 H0 Z" />
          </svg>
        </div>
        {trend === "up" && (
          <svg className="lui-bcard-bolt" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M24 0 L12 42 L22 44 L8 100 L32 36 L21 34 L30 0 Z" />
          </svg>
        )}
        <div className="lui-bcard-top">
          <span className="lui-bcard-brand">{brand}</span>
          <span className="lui-bcard-battery" aria-hidden="true">
            <span className="lui-bcard-cell">
              <span className="lui-bcard-cell-fill" />
            </span>
            {procent}%
          </span>
        </div>
        <span className="lui-bcard-chip" aria-hidden="true" />
        <div className="lui-bcard-body">
          <span className="lui-bcard-label">{t.label}</span>
          <span className="lui-bcard-amount" aria-hidden="true">
            {geld.format(getoond)}
          </span>
          <span className="lui-sr-only">{geld.format(balance)}</span>
        </div>
        <span className="lui-bcard-number" aria-hidden="true">
          •••• {last4}
        </span>
      </div>
      {status && (
        <div className="lui-bcard-status" role="status">
          <span className="lui-bcard-status-text">
            {statusTekst} · {procent}%
          </span>
          <span className="lui-bcard-status-bar" aria-hidden="true">
            <span className="lui-bcard-status-fill" />
          </span>
        </div>
      )}
    </div>
  );
});
