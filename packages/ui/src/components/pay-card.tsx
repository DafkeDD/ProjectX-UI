"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export type PayCardStatus = "idle" | "processing" | "approved" | "declined";
export type PayCardBrand = "visa" | "mastercard" | "amex" | "bancontact" | "card";

/** Herkent het merk aan de eerste cijfers. */
export function detectCardBrand(number: string): PayCardBrand {
  const n = number.replace(/\D/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^(6703|4796)/.test(n)) return "bancontact";
  return "card";
}

/** Zet een nummer in groepjes van 4 (Amex 4-6-5). */
export function formatCardNumber(number: string) {
  const n = number.replace(/\D/g, "").slice(0, 19);
  if (detectCardBrand(n) === "amex") return [n.slice(0, 4), n.slice(4, 10), n.slice(10, 15)].filter(Boolean).join(" ");
  return n.replace(/(.{4})/g, "$1 ").trim();
}

export interface PayCardTexts {
  name: string;
  expiry: string;
  cvc: string;
  processing: string;
  approved: string;
  declined: string;
}

const STANDAARD: PayCardTexts = {
  name: "Naam op kaart",
  expiry: "MM/JJ",
  cvc: "CVC",
  processing: "Je bank vragen …",
  approved: "Goedgekeurd",
  declined: "Geweigerd",
};

const MERK: Record<PayCardBrand, string> = { visa: "VISA", mastercard: "mastercard", amex: "AMEX", bancontact: "Bancontact", card: "" };

export interface PayCardProps extends React.HTMLAttributes<HTMLDivElement> {
  number?: string;
  name?: string;
  expiry?: string;
  cvc?: string;
  /** Toon de achterkant (bv. als het CVC-veld focus heeft). */
  flipped?: boolean;
  status?: PayCardStatus;
  tone?: "accent" | "dark" | "red" | "blue" | "green";
  texts?: Partial<PayCardTexts>;
}

/**
 * PayCard — betaalkaart die live meeschrijft met het formulier. Bij het CVC-veld draait hij
 * om; tijdens het betalen loopt er een lijn rond de rand, en daarna kleurt de rand groen
 * (goedgekeurd) of rood (geweigerd).
 */
export const PayCard = React.forwardRef<HTMLDivElement, PayCardProps>(function PayCard(
  { number = "", name = "", expiry = "", cvc = "", flipped = false, status = "idle", tone = "accent", texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const merk = detectCardBrand(number);
  const cijfers = number.replace(/\D/g, "");
  const lengte = merk === "amex" ? 15 : 16;
  const vol = formatCardNumber(cijfers.padEnd(lengte, "•"));
  const zichtbaar = formatCardNumber(cijfers);
  const label = status === "processing" ? t.processing : status === "approved" ? t.approved : status === "declined" ? t.declined : "";
  return (
    <div
      ref={ref}
      className={cn("lui-paycard", className)}
      data-flipped={flipped ? "" : undefined}
      data-status={status}
      data-tone={tone}
      role="img"
      aria-label={[MERK[merk] || "Kaart", zichtbaar ? `eindigt op ${cijfers.slice(-4)}` : "", name, label].filter(Boolean).join(", ")}
      {...rest}
    >
      <div className="lui-paycard-inner">
        <div className="lui-paycard-face" data-side="front" aria-hidden="true">
          <div className="lui-paycard-top">
            <span className="lui-paycard-chip" />
            <span className="lui-paycard-brand">{MERK[merk]}</span>
          </div>
          <div className="lui-paycard-number">{vol.split("").map((c, i) => <span key={i} data-empty={c === "•" ? "" : undefined}>{c}</span>)}</div>
          <div className="lui-paycard-bottom">
            <span className="lui-paycard-name">{name || t.name}</span>
            <span className="lui-paycard-exp">{expiry || t.expiry}</span>
          </div>
        </div>
        <div className="lui-paycard-face" data-side="back" aria-hidden="true">
          <span className="lui-paycard-stripe" />
          <div className="lui-paycard-sign">
            <span />
            <b>{cvc || t.cvc}</b>
          </div>
        </div>
      </div>
      <svg className="lui-paycard-trace" viewBox="0 0 340 214" preserveAspectRatio="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="337" height="211" rx="16" pathLength="100" />
      </svg>
      {label ? <span className="lui-paycard-status" aria-live="polite">{label}</span> : null}
    </div>
  );
});
