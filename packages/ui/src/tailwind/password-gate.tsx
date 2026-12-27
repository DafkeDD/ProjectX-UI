"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export type PasswordVerdict = "empty" | "short" | "common" | "weak" | "strong";

const GEWOON = ["password", "wachtwoord", "qwerty", "azerty", "welkom", "welcome", "letmein", "admin", "iloveyou", "abc123", "monkey", "dragon"];

/** Beoordeelt een wachtwoord zoals PasswordGate dat doet: lengte wint van tekens. */
export function evaluatePassword(pw: string, minLength = 15): PasswordVerdict {
  if (!pw) return "empty";
  const klein = pw.toLowerCase();
  if (GEWOON.some((w) => klein.includes(w)) || /(.)\1{3,}/.test(pw) || /(?:0123|1234|2345|3456|4567|5678|6789|abcd)/.test(klein)) return "common";
  if (pw.length < Math.min(8, minLength)) return "short";
  if (pw.length < minLength) return "weak";
  return "strong";
}

export interface PasswordGateTexts {
  label: string;
  show: string;
  hide: string;
  empty: string;
  short: string;
  common: string;
  weak: (wordsLeft: number) => string;
  strong: string;
  thrown: (reason: string) => string;
}

const STANDAARD: PasswordGateTexts = {
  label: "Wachtwoord",
  show: "Wachtwoord tonen",
  hide: "Wachtwoord verbergen",
  empty: "15+ tekens, bv. 3 woorden.",
  short: "Te kort. Probeer 3 of 4 woorden.",
  common: "Bekend patroon. Lengte wint van tekens.",
  weak: (n) => `Zwak. Nog ${n} ${n === 1 ? "woord" : "woorden"} erbij.`,
  strong: "Sterk. Lang wint van slim.",
  thrown: (r) => `Eruit gegooid: ${r}`,
};

export interface PasswordGateProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Vanaf hoeveel tekens het wachtwoord sterk is. */
  minLength?: number;
  /** Wordt opgeroepen als een zwak wachtwoord eruit gegooid wordt (bij het versturen van het formulier). */
  onReject?: (verdict: PasswordVerdict, password: string) => void;
  texts?: Partial<PasswordGateTexts>;
}

/**
 * PasswordGate — wachtwoordveld dat zwakke wachtwoorden er letterlijk uitgooit. Verstuur je
 * het formulier met een te kort of te bekend wachtwoord, dan vliegen de bolletjes het veld uit,
 * wordt het veld leeg en zegt een korte zin waarom. Een sterk wachtwoord laat het door.
 */
export const PasswordGate = React.forwardRef<HTMLInputElement, PasswordGateProps>(function PasswordGate(
  { value, defaultValue = "", onValueChange, minLength = 15, onReject, texts, id, className, style, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const auto = React.useId();
  const veldId = id ?? auto;
  const [eigen, setEigen] = React.useState(defaultValue);
  const pw = value ?? eigen;
  const [toon, setToon] = React.useState(false);
  const [gegooid, setGegooid] = React.useState<{ n: number; reden: string; key: number } | null>(null);
  const binnen = React.useRef<HTMLInputElement | null>(null);
  const oordeel = evaluatePassword(pw, minLength);
  const zet = (s: string) => {
    if (value === undefined) setEigen(s);
    onValueChange?.(s);
  };
  const laatste = React.useRef({ pw, oordeel, zet, onReject, t });
  laatste.current = { pw, oordeel, zet, onReject, t };

  React.useEffect(() => {
    const form = binnen.current?.form;
    if (!form) return;
    const opVerzenden = (e: Event) => {
      const { pw: p, oordeel: o, zet: z, onReject: r, t: tt } = laatste.current;
      if (o === "strong") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const reden = o === "common" ? tt.common : o === "weak" ? tt.short : o === "empty" ? tt.empty : tt.short;
      setGegooid({ n: Math.min(p.length, 18), reden, key: Date.now() });
      z("");
      r?.(o, p);
      binnen.current?.focus();
    };
    form.addEventListener("submit", opVerzenden, true);
    return () => form.removeEventListener("submit", opVerzenden, true);
  }, []);

  const woordenOver = Math.max(1, Math.ceil((minLength - pw.length) / 5));
  const melding = gegooid && !pw
    ? t.thrown(gegooid.reden)
    : oordeel === "strong" ? t.strong : oordeel === "common" ? t.common : oordeel === "short" ? t.short : oordeel === "weak" ? t.weak(woordenOver) : t.empty;
  const toonOordeel = gegooid && !pw ? "thrown" : oordeel;

  return (
    <div className={cn("ui-pwgate grid gap-[6px] min-w-0", className)} style={style} data-verdict={toonOordeel}>
      <label htmlFor={veldId} className="text-[13px] font-semibold text-text-2">{t.label}</label>
      <div className="relative">
        <input
          ref={(el) => {
            binnen.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          id={veldId}
          type={toon ? "text" : "password"}
          className="w-full h-[44px] p-[0_42px_0_14px] rounded-md border border-solid border-border-strong bg-surface text-text text-[15px] tracking-[.04em] outline-none [transition:border-color_var(--dur),_box-shadow_var(--dur)] focus:border-accent focus:shadow-ring [.ui-pwgate[data-verdict='thrown']_&]:border-red [.ui-pwgate[data-verdict='thrown']_&]:[animation:lui-pwgate-schud_.4s_var(--ease-out)] motion-reduce:[.ui-pwgate[data-verdict='thrown']_&]:[animation:none]"
          value={pw}
          autoComplete="new-password"
          aria-describedby={`${veldId}-melding`}
          aria-invalid={toonOordeel === "thrown" || undefined}
          onChange={(e) => {
            zet(e.target.value);
            if (gegooid) setGegooid(null);
          }}
          {...rest}
        />
        <button type="button" className="absolute right-[6px] top-[50%] [transform:translateY(-50%)] grid place-items-center w-[32px] h-[32px] border-0 rounded-sm bg-transparent text-text-3 cursor-pointer hover:text-text hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring" aria-label={toon ? t.hide : t.show} aria-pressed={toon} onClick={() => setToon((x) => !x)}>
          <Icon name={toon ? "eyeOff" : "eye"} size={16} />
        </button>
        {gegooid ? (
          <span key={gegooid.key} className="absolute left-[14px] top-[50%] flex gap-[5px] pointer-events-none [&>i]:w-[7px] [&>i]:h-[7px] [&>i]:mt-[-3.5px] [&>i]:rounded-full [&>i]:bg-text [&>i]:[animation:lui-pwgate-gooi_.75s_cubic-bezier(.3,_.1,_.6,_1)_both] [&>i]:[animation-delay:calc(var(--i)_*_18ms)] motion-reduce:hidden" aria-hidden="true">
            {Array.from({ length: gegooid.n }, (_, i) => (
              <i key={i} style={{ "--i": i, "--x": `${(((i * 53) % 21) - 10) * 9}px`, "--r": `${((i * 71) % 7) * 40 - 120}deg` } as React.CSSProperties} />
            ))}
          </span>
        ) : null}
        <span className="absolute left-[8px] right-[8px] bottom-0 h-[2px] rounded-[2px] bg-text-3 [transform-origin:left] [transform:scaleX(var(--p,_0))] [transition:transform_var(--dur)_var(--ease-out),_background_var(--dur)] [.ui-pwgate[data-verdict='short']_&]:bg-red [.ui-pwgate[data-verdict='common']_&]:bg-red [.ui-pwgate[data-verdict='weak']_&]:bg-amber [.ui-pwgate[data-verdict='strong']_&]:bg-green" aria-hidden="true" style={{ "--p": Math.min(1, pw.length / minLength) } as React.CSSProperties} />
      </div>
      <p id={`${veldId}-melding`} className="m-0 text-[12.5px] text-text-3 [.ui-pwgate[data-verdict='short']_&]:text-red [.ui-pwgate[data-verdict='common']_&]:text-red [.ui-pwgate[data-verdict='thrown']_&]:text-red [.ui-pwgate[data-verdict='weak']_&]:text-amber [.ui-pwgate[data-verdict='strong']_&]:text-green" aria-live="polite">{melding}</p>
    </div>
  );
});
