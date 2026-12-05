"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-plancheck relative isolate overflow-hidden w-full max-w-[340px] p-[22px_18px_16px] bg-surface text-text border border-solid border-border rounded-2xl shadow-lg text-base [transition:border-color_var(--dur-slow)_var(--ease),_box-shadow_var(--dur-slow)_var(--ease)] data-[state=busy]:[border-color:color-mix(in_srgb,_var(--violet)_40%,_var(--border))] data-[state=done]:[border-color:color-mix(in_srgb,_var(--green)_35%,_var(--border))] motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", className)}
      {...rest}
    >
      <span className="absolute inset-[-20%] z-[0] pointer-events-none opacity-[0] [background:radial-gradient(40%_32%_at_30%_88%,_color-mix(in_srgb,_var(--violet)_70%,_transparent),_transparent_70%),_radial-gradient(42%_34%_at_55%_92%,_color-mix(in_srgb,_var(--blue)_70%,_transparent),_transparent_70%),_radial-gradient(36%_30%_at_78%_86%,_color-mix(in_srgb,_var(--amber)_60%,_transparent),_transparent_70%),_radial-gradient(50%_30%_at_50%_100%,_color-mix(in_srgb,_var(--accent)_60%,_transparent),_transparent_70%)] [filter:blur(18px)] [transform:translateY(45%)] [transition:opacity_.5s_var(--ease),_transform_1.2s_var(--ease-out)] [.ui-plancheck[data-state='busy']_&]:opacity-[1] [.ui-plancheck[data-state='busy']_&]:[transform:translateY(-24%)] [.ui-plancheck[data-state='busy']_&]:[animation:lui-plancheck-drift_2.4s_var(--ease)_infinite_alternate] [.ui-plancheck[data-state='done']_&]:bg-[radial-gradient(60%_45%_at_50%_20%,_color-mix(in_srgb,_var(--green)_65%,_transparent),_transparent_70%)] [.ui-plancheck[data-state='done']_&]:[transform:none] [.ui-plancheck[data-state='done']_&]:[animation:lui-plancheck-fade_1.6s_var(--ease)_forwards] motion-reduce:[animation:none]! motion-reduce:[transition:none]!" aria-hidden="true" />
      <span className="absolute z-[2] top-[42px] left-[50%] w-[40px] h-[40px] m-[-20px_0_0_-20px] rounded-full border-[3px] border-solid border-green opacity-[0] pointer-events-none shadow-[0_0_24px_color-mix(in_srgb,_var(--green)_60%,_transparent),_inset_0_0_18px_color-mix(in_srgb,_var(--green)_40%,_transparent)] [.ui-plancheck[data-state='done']_&]:[animation:lui-plancheck-ring_.9s_var(--ease-out)_forwards]" aria-hidden="true" />

      {stage === "done" ? (
        <div className="relative z-[1] flex flex-col items-center [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[filter:blur(2.5px)] [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:opacity-[.55] [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[transition:filter_.5s_var(--ease),_opacity_.5s_var(--ease)] motion-reduce:[.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[filter:none] [&>:not(.ui-plancheck-badge)]:[animation:lui-plancheck-sharpen_.7s_var(--ease)_.15s_both]" key="klaar">
          <span className="ui-plancheck-badge grid place-items-center w-[40px] h-[40px] rounded-full mb-[12px] bg-green text-text-inv shadow-[0_0_0_6px_color-mix(in_srgb,_var(--green)_18%,_transparent)] [.ui-plancheck[data-state='done']_&]:[animation:lui-plancheck-pop_.5s_var(--ease-pop)_.1s_both]">
            <Icon name="check" size={20} />
          </span>
          <h3 id={titleId} className="m-0 text-[17px] font-bold tracking-[-0.01em] text-center">{t.doneTitle}</h3>
          {email && <p className="m-[4px_0_0] text-sm text-text-3 text-center">{t.receiptSent(email)}</p>}
          <dl className="self-stretch m-[14px_0_0] py-[4px] px-[12px] bg-surface-2 border border-solid border-border rounded-lg mt-[16px]">
            <div className="ui-plancheck-row flex justify-between gap-[12px] py-[8px] px-0 text-[13px] [.ui-plancheck-row+&]:border-t [.ui-plancheck-row+&]:border-solid [.ui-plancheck-row+&]:border-t-border [&_dt]:text-text-3 [&_dd]:m-0 [&_dd]:font-semibold [&_dd]:text-right"><dt>{t.paid}</dt><dd>{bedrag}</dd></div>
            <div className="ui-plancheck-row flex justify-between gap-[12px] py-[8px] px-0 text-[13px] [.ui-plancheck-row+&]:border-t [.ui-plancheck-row+&]:border-solid [.ui-plancheck-row+&]:border-t-border [&_dt]:text-text-3 [&_dd]:m-0 [&_dd]:font-semibold [&_dd]:text-right"><dt>{t.card}</dt><dd>{kaart}</dd></div>
            <div className="ui-plancheck-row flex justify-between gap-[12px] py-[8px] px-0 text-[13px] [.ui-plancheck-row+&]:border-t [.ui-plancheck-row+&]:border-solid [.ui-plancheck-row+&]:border-t-border [&_dt]:text-text-3 [&_dd]:m-0 [&_dd]:font-semibold [&_dd]:text-right"><dt>{t.date}</dt><dd>{datum}</dd></div>
          </dl>
          <div className="self-stretch m-[14px_0_0] px-[12px] bg-surface-2 border border-solid border-border rounded-lg flex items-center justify-between gap-[10px] mt-[8px] p-[6px_6px_6px_12px] text-[13px]">
            <span>
              <span className="text-text-3">{t.order}</span> <strong>{order}</strong>
            </span>
            <CopyButton value={order} size="sm" variant="ghost" />
          </div>
          <button type="button" className="ui-plancheck-pay self-stretch inline-flex items-center justify-center gap-[8px] h-[42px] mt-[16px] border-0 rounded-full bg-text text-surface text-[14px] font-[650] cursor-pointer [transition:transform_var(--dur-fast)_var(--ease),_opacity_var(--dur-fast)] hover:opacity-[.92] active:[transform:scale(.98)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default disabled:opacity-[.78] [.ui-plancheck[data-state='error']_&]:[animation:lui-plancheck-shake_.4s_var(--ease)]" onClick={onDone}>
            {t.done}
          </button>
          <p className="inline-flex items-center gap-[5px] m-[10px_0_0] text-[11.5px] text-center text-green">
            <Icon name="check" size={13} /> {t.active(plan)}
          </p>
        </div>
      ) : (
        <div className="relative z-[1] flex flex-col items-center [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[filter:blur(2.5px)] [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:opacity-[.55] [.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[transition:filter_.5s_var(--ease),_opacity_.5s_var(--ease)] motion-reduce:[.ui-plancheck[data-state='busy']_&]:[&>:not(.ui-plancheck-pay)]:[filter:none]" key="kassa" aria-busy={stage === "busy" || undefined}>
          <span className="ui-plancheck-badge grid place-items-center w-[40px] h-[40px] rounded-full bg-surface-3 text-text-2 mb-[12px]">
            <Icon name="creditcard" size={18} />
          </span>
          <h3 id={titleId} className="m-0 text-[17px] font-bold tracking-[-0.01em] text-center">{plan}</h3>
          <p className="m-[4px_0_0] text-sm text-text-3 text-center">
            {bedrag}
            {period ? <> {period}</> : null}
          </p>
          {features.length > 0 && (
            <ul className="self-stretch m-[14px_0_0] py-[4px] px-[12px] bg-surface-2 border border-solid border-border rounded-lg list-none [&_li]:flex [&_li]:items-center [&_li]:gap-[9px] [&_li]:py-[9px] [&_li]:px-0 [&_li]:text-[13px] [&_li]:text-text-2 [&_li+li]:border-t [&_li+li]:border-solid [&_li+li]:border-t-border [&_svg]:flex-none [&_svg]:text-text-3">
              {features.map((feature, index) => (
                <li key={index}>
                  <Icon name="check" size={14} />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <div className="self-stretch m-[14px_0_0] bg-surface-2 border border-solid border-border rounded-lg flex items-center gap-[10px] mt-[8px] py-[9px] px-[12px]">
            <span className="flex-none py-[2px] px-[5px] rounded-[4px] bg-blue text-text-inv text-[9px] font-[800] tracking-[.04em] [font-style:italic]" aria-hidden="true">{merkCode(method.brand)}</span>
            <span className="flex-1 min-w-0 text-[13px] font-[550]">{kaart}</span>
            {onChangeMethod && (
              <button type="button" className="inline-flex items-center gap-[3px] py-[3px] px-[4px] border-0 bg-transparent text-text-3 text-[12px] cursor-pointer rounded-xs hover:text-text focus-visible:outline-none focus-visible:shadow-ring" onClick={onChangeMethod} disabled={stage === "busy"}>
                {t.change}
                <Icon name="chevronDown" size={13} />
              </button>
            )}
          </div>
          <button type="button" className="ui-plancheck-pay self-stretch inline-flex items-center justify-center gap-[8px] h-[42px] mt-[16px] border-0 rounded-full bg-text text-surface text-[14px] font-[650] cursor-pointer [transition:transform_var(--dur-fast)_var(--ease),_opacity_var(--dur-fast)] hover:opacity-[.92] active:[transform:scale(.98)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default disabled:opacity-[.78] [.ui-plancheck[data-state='error']_&]:[animation:lui-plancheck-shake_.4s_var(--ease)]" onClick={() => void pay()} disabled={stage === "busy"}>
            {stage === "busy" ? (
              <>
                <span className="w-[14px] h-[14px] rounded-full border-[2px] border-solid border-[color:color-mix(in_srgb,_var(--surface)_35%,_transparent)] border-t-surface [animation:lui-plancheck-spin_.7s_linear_infinite]" aria-hidden="true" />
                {t.busy}
              </>
            ) : (
              <>
                {t.pay} {bedrag}
              </>
            )}
          </button>
          {stage === "error" ? (
            <p className="inline-flex items-center gap-[5px] m-[10px_0_0] text-[11.5px] text-center text-red" role="alert">{t.error}</p>
          ) : (
            <p className="inline-flex items-center gap-[5px] m-[10px_0_0] text-[11.5px] text-text-3 text-center">
              <Icon name="lock" size={12} /> {t.secure}
            </p>
          )}
        </div>
      )}
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">
        {stage === "busy" ? t.busy : stage === "done" ? t.doneTitle : ""}
      </span>
    </div>
  );
});
