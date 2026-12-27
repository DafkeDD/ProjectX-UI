"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("ui-paycard [--lui-pc:var(--accent)] relative w-full max-w-[340px] aspect-[340/214] [perspective:1000px] mb-[26px] text-[color:#fff] data-[tone=dark]:[--lui-pc:color-mix(in_oklab,_var(--text)_92%,_var(--surface))] data-[tone=red]:[--lui-pc:color-mix(in_oklab,_var(--red)_75%,_#000)] data-[tone=blue]:[--lui-pc:var(--blue)] data-[tone=green]:[--lui-pc:color-mix(in_oklab,_var(--green)_80%,_#000)]", className)}
      data-flipped={flipped ? "" : undefined}
      data-status={status}
      data-tone={tone}
      role="img"
      aria-label={[MERK[merk] || "Kaart", zichtbaar ? `eindigt op ${cijfers.slice(-4)}` : "", name, label].filter(Boolean).join(", ")}
      {...rest}
    >
      <div className="relative w-full h-full [transform-style:preserve-3d] [transition:transform_.7s_var(--ease-out)] [.ui-paycard[data-flipped]_&]:[transform:rotateY(180deg)] [.ui-paycard[data-status='declined']_&]:[animation:lui-paycard-schud_.4s_var(--ease-out)] motion-reduce:[transition:none]">
        <div className="absolute inset-0 flex flex-col justify-between py-[7%] px-[7.5%] rounded-[16px] bg-[color:var(--lui-pc)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] shadow-md overflow-hidden before:content-[''] before:absolute before:right-[-30%] before:top-[-60%] before:w-[90%] before:h-[160%] before:rounded-full before:bg-[color:color-mix(in_oklab,_#fff_8%,_transparent)] before:pointer-events-none data-[side=back]:[transform:rotateY(180deg)] data-[side=back]:p-[9%_0_0] data-[side=back]:justify-start data-[side=back]:gap-[9%]" data-side="front" aria-hidden="true">
          <div className="flex items-center justify-between">
            <span className="w-[15%] aspect-[4/3] rounded-[5px] bg-[color:color-mix(in_oklab,_var(--amber)_70%,_#fff)]" />
            <span className="text-[15px] font-[800] tracking-[.04em] [font-style:italic]">{MERK[merk]}</span>
          </div>
          <div className="flex text-[21px] font-semibold tracking-[.06em] tabular-nums [white-space:pre] [&>span]:inline-block [&>span]:min-w-[.62em] [&>span]:text-center [&>span]:[animation:lui-paycard-cijfer_.25s_var(--ease-out)] [&>span[data-empty]]:opacity-[.45] [&>span[data-empty]]:[animation:none] motion-reduce:[&>span]:[animation:none]">{vol.split("").map((c, i) => <span key={i} data-empty={c === "•" ? "" : undefined}>{c}</span>)}</div>
          <div className="flex justify-between gap-[10px] text-[13px] font-semibold uppercase tracking-[.05em]">
            <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{name || t.name}</span>
            <span className="tabular-nums">{expiry || t.expiry}</span>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col justify-between py-[7%] px-[7.5%] rounded-[16px] bg-[color:var(--lui-pc)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] shadow-md overflow-hidden before:content-[''] before:absolute before:right-[-30%] before:top-[-60%] before:w-[90%] before:h-[160%] before:rounded-full before:bg-[color:color-mix(in_oklab,_#fff_8%,_transparent)] before:pointer-events-none data-[side=back]:[transform:rotateY(180deg)] data-[side=back]:p-[9%_0_0] data-[side=back]:justify-start data-[side=back]:gap-[9%]" data-side="back" aria-hidden="true">
          <span className="block h-[20%] bg-[color:color-mix(in_oklab,_#000_75%,_var(--lui-pc))]" />
          <div className="flex items-center my-0 mx-[7.5%] h-[18%] rounded-[4px] bg-[color:#fff] overflow-hidden [&_span]:flex-1 [&_span]:h-full [&_span]:bg-[repeating-linear-gradient(-45deg,_#fff_0_6px,_color-mix(in_oklab,_#000_8%,_#fff)_6px_12px)] [&_b]:py-0 [&_b]:px-[12px] [&_b]:text-[color:#000] [&_b]:text-[15px] [&_b]:[font-style:italic] [&_b]:tracking-[.1em]">
            <span />
            <b>{cvc || t.cvc}</b>
          </div>
        </div>
      </div>
      <svg className="absolute inset-[-5px] w-[calc(100%_+_10px)] h-[calc(100%_+_10px)] pointer-events-none overflow-visible [&_rect]:[fill:none] [&_rect]:[stroke:transparent] [&_rect]:[stroke-width:2.5] [&_rect]:[stroke-dasharray:22_78] [&_rect]:[transition:stroke_var(--dur)] [.ui-paycard[data-status='processing']_&]:[&_rect]:stroke-text [.ui-paycard[data-status='processing']_&]:[&_rect]:[animation:lui-paycard-spoor_1.4s_linear_infinite] [.ui-paycard[data-status='approved']_&]:[&_rect]:stroke-green [.ui-paycard[data-status='approved']_&]:[&_rect]:[stroke-dasharray:100_0] [.ui-paycard[data-status='declined']_&]:[&_rect]:stroke-red [.ui-paycard[data-status='declined']_&]:[&_rect]:[stroke-dasharray:100_0] motion-reduce:[.ui-paycard[data-status='processing']_&]:[&_rect]:[animation-duration:4s]" viewBox="0 0 340 214" preserveAspectRatio="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="337" height="211" rx="16" pathLength="100" />
      </svg>
      {label ? <span className="absolute left-0 right-0 bottom-[-26px] text-center text-[12.5px] font-semibold text-text-2 [.ui-paycard[data-status='approved']_&]:text-green [.ui-paycard[data-status='declined']_&]:text-red" aria-live="polite">{label}</span> : null}
    </div>
  );
});
