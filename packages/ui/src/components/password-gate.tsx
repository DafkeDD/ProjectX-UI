"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div className={cn("lui-pwgate", className)} style={style} data-verdict={toonOordeel}>
      <label htmlFor={veldId} className="lui-pwgate-label">{t.label}</label>
      <div className="lui-pwgate-box">
        <input
          ref={(el) => {
            binnen.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          id={veldId}
          type={toon ? "text" : "password"}
          className="lui-pwgate-input"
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
        <button type="button" className="lui-pwgate-eye" aria-label={toon ? t.hide : t.show} aria-pressed={toon} onClick={() => setToon((x) => !x)}>
          <Icon name={toon ? "eyeOff" : "eye"} size={16} />
        </button>
        {gegooid ? (
          <span key={gegooid.key} className="lui-pwgate-thrown" aria-hidden="true">
            {Array.from({ length: gegooid.n }, (_, i) => (
              <i key={i} style={{ "--i": i, "--x": `${(((i * 53) % 21) - 10) * 9}px`, "--r": `${((i * 71) % 7) * 40 - 120}deg` } as React.CSSProperties} />
            ))}
          </span>
        ) : null}
        <span className="lui-pwgate-meter" aria-hidden="true" style={{ "--p": Math.min(1, pw.length / minLength) } as React.CSSProperties} />
      </div>
      <p id={`${veldId}-melding`} className="lui-pwgate-hint" aria-live="polite">{melding}</p>
    </div>
  );
});
