"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { CopyButton } from "./copy-button";

export type PlanCheckoutStage = "idle" | "busy" | "done" | "error";

export interface PlanCheckoutTexts {
  pay: React.ReactNode;
  busy: React.ReactNode;
  change: React.ReactNode;
  secure: React.ReactNode;
  error: React.ReactNode;
  doneTitle: React.ReactNode;
  /** Krijgt het e-mailadres mee. */
  receiptSent: (email: string) => React.ReactNode;
  paid: React.ReactNode;
  card: React.ReactNode;
  date: React.ReactNode;
  order: React.ReactNode;
  done: React.ReactNode;
  /** Krijgt de naam van het plan mee. */
  active: (plan: string) => React.ReactNode;
}

const NL: PlanCheckoutTexts = {
  pay: "Betalen",
  busy: "Bezig met betalen…",
  change: "Wijzigen",
  secure: "Versleutelde betaling · altijd opzegbaar",
  error: "De betaling is niet gelukt. Probeer het opnieuw.",
  doneTitle: "Betaling gelukt",
  receiptSent: (email) => `Ontvangstbewijs verstuurd naar ${email}`,
  paid: "Betaald",
  card: "Kaart",
  date: "Datum",
  order: "Bestelling",
  done: "Klaar",
  active: (plan) => `${plan} is actief`,
};

export interface PlanCheckoutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Naam van het plan, bv. "Pro". */
  plan: string;
  /** Te betalen bedrag, bv. 20. */
  amount: number;
  currency?: string;
  locale?: string;
  /** Regel onder de titel, bv. "vandaag, daarna maandelijks". */
  period?: React.ReactNode;
  /** Wat het plan inhoudt; elk punt krijgt een vinkje. */
  features?: React.ReactNode[];
  /** Opgeslagen betaalmiddel. */
  method: { brand: string; last4: string };
  /** Toont "Wijzigen" naast het betaalmiddel. */
  onChangeMethod?: () => void;
  /** Voor de regel op het ontvangstbewijs. */
  email?: string;
  /** Bestelnummer op het ontvangstbewijs; zonder wordt er een gemaakt. */
  orderId?: string;
  /** Doet de betaling; `false` of een fout geeft de foutstatus. */
  onPay?: () => boolean | void | Promise<boolean | void>;
  /** Na de knop "Klaar" op het ontvangstbewijs. */
  onDone?: () => void;
  /** Minimale duur van de verwerking in ms, zodat de animatie kan uitspelen. */
  minDuration?: number;
  /** Gecontroleerde fase, bv. om een stap te tonen. */
  stage?: PlanCheckoutStage;
  texts?: Partial<PlanCheckoutTexts>;
}

/** Korte code op het kaartlogo: VISA, MC, AMEX … */
function merkCode(brand: string) {
  const naam = brand.toLowerCase();
  if (naam.startsWith("master")) return "MC";
  if (naam.startsWith("american") || naam === "amex") return "AMEX";
  return brand.slice(0, 4).toUpperCase();
}

/**
 * PlanCheckout — een abonnement bevestigen met een opgeslagen kaart. Tijdens het betalen
 * stijgt er een kleurgloed door de kaart; daarna volgt een groene ring en het ontvangstbewijs.
 */
export const PlanCheckout = React.forwardRef<HTMLDivElement, PlanCheckoutProps>(function PlanCheckout(
  {
    plan,
    amount,
    currency = "EUR",
    locale = "nl-BE",
    period,
    features = [],
    method,
    onChangeMethod,
    email,
    orderId,
    onPay,
    onDone,
    minDuration = 1600,
    stage: stageProp,
    texts: textsProp,
    className,
    ...rest
  },
  ref
) {
  const t = { ...NL, ...textsProp };
  const [ownStage, setStage] = React.useState<PlanCheckoutStage>("idle");
  const stage = stageProp ?? ownStage;
  const [paidAt, setPaidAt] = React.useState<Date | null>(null);
  const [order, setOrder] = React.useState(orderId ?? "");
  const turn = React.useRef(0);
  React.useEffect(() => () => void (turn.current += 1), []);

  const bedrag = new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
  const kaart = `${method.brand} ·· ${method.last4}`;
  const titleId = React.useId();

  async function pay() {
    if (stage === "busy") return;
    const id = (turn.current += 1);
    setStage("busy");
    const start = Date.now();
    let ok = true;
    try {
      ok = (await onPay?.()) !== false;
    } catch {
      ok = false;
    }
    const rest = minDuration - (Date.now() - start);
    if (rest > 0) await new Promise((resolve) => window.setTimeout(resolve, rest));
    if (id !== turn.current) return;
    if (ok) {
      setPaidAt(new Date());
      setOrder((current) => orderId ?? (current || `PX-${Math.floor(10000 + Math.random() * 90000)}`));
    }
    setStage(ok ? "done" : "error");
  }

  const datum = (paidAt ?? new Date()).toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      data-state={stage}
      className={cn("lui-plancheck", className)}
      {...rest}
    >
      <span className="lui-plancheck-glow" aria-hidden="true" />
      <span className="lui-plancheck-ring" aria-hidden="true" />

      {stage === "done" ? (
        <div className="lui-plancheck-body lui-plancheck-receipt" key="klaar">
          <span className="lui-plancheck-badge lui-plancheck-badge-done">
            <Icon name="check" size={20} />
          </span>
          <h3 id={titleId} className="lui-plancheck-title">{t.doneTitle}</h3>
          {email && <p className="lui-plancheck-sub">{t.receiptSent(email)}</p>}
          <dl className="lui-plancheck-box lui-plancheck-rows">
            <div className="lui-plancheck-row"><dt>{t.paid}</dt><dd>{bedrag}</dd></div>
            <div className="lui-plancheck-row"><dt>{t.card}</dt><dd>{kaart}</dd></div>
            <div className="lui-plancheck-row"><dt>{t.date}</dt><dd>{datum}</dd></div>
          </dl>
          <div className="lui-plancheck-box lui-plancheck-order">
            <span>
              <span className="lui-plancheck-dim">{t.order}</span> <strong>{order}</strong>
            </span>
            <CopyButton value={order} size="sm" variant="ghost" />
          </div>
          <button type="button" className="lui-plancheck-pay" onClick={onDone}>
            {t.done}
          </button>
          <p className="lui-plancheck-foot lui-plancheck-foot-ok">
            <Icon name="check" size={13} /> {t.active(plan)}
          </p>
        </div>
      ) : (
        <div className="lui-plancheck-body" key="kassa" aria-busy={stage === "busy" || undefined}>
          <span className="lui-plancheck-badge">
            <Icon name="creditcard" size={18} />
          </span>
          <h3 id={titleId} className="lui-plancheck-title">{plan}</h3>
          <p className="lui-plancheck-sub">
            {bedrag}
            {period ? <> {period}</> : null}
          </p>
          {features.length > 0 && (
            <ul className="lui-plancheck-box lui-plancheck-features">
              {features.map((feature, index) => (
                <li key={index}>
                  <Icon name="check" size={14} />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <div className="lui-plancheck-box lui-plancheck-method">
            <span className="lui-plancheck-brand" aria-hidden="true">{merkCode(method.brand)}</span>
            <span className="lui-plancheck-method-text">{kaart}</span>
            {onChangeMethod && (
              <button type="button" className="lui-plancheck-change" onClick={onChangeMethod} disabled={stage === "busy"}>
                {t.change}
                <Icon name="chevronDown" size={13} />
              </button>
            )}
          </div>
          <button type="button" className="lui-plancheck-pay" onClick={() => void pay()} disabled={stage === "busy"}>
            {stage === "busy" ? (
              <>
                <span className="lui-plancheck-spin" aria-hidden="true" />
                {t.busy}
              </>
            ) : (
              <>
                {t.pay} {bedrag}
              </>
            )}
          </button>
          {stage === "error" ? (
            <p className="lui-plancheck-foot lui-plancheck-foot-error" role="alert">{t.error}</p>
          ) : (
            <p className="lui-plancheck-foot">
              <Icon name="lock" size={12} /> {t.secure}
            </p>
          )}
        </div>
      )}
      <span className="lui-sr-only" role="status" aria-live="polite">
        {stage === "busy" ? t.busy : stage === "done" ? t.doneTitle : ""}
      </span>
    </div>
  );
});
