"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

type Uitkomst = boolean | void | Promise<boolean | void>;
export type PasswordMorphStep = "password" | "code" | "verifying" | "verified";

export interface PasswordMorphTexts {
  password: string;
  submit: string;
  code: string;
  codeHint: string;
  wrongPassword: string;
  wrongCode: string;
  verifying: string;
  verified: string;
  back: string;
}

const STANDAARD: PasswordMorphTexts = {
  password: "Wachtwoord",
  submit: "Doorgaan",
  code: "Verificatiecode",
  codeHint: "Typ de 6 cijfers uit je app.",
  wrongPassword: "Dat wachtwoord klopt niet.",
  wrongCode: "Die code klopt niet. Probeer opnieuw.",
  verifying: "Controleren …",
  verified: "Geverifieerd",
  back: "Terug naar wachtwoord",
};

export interface PasswordMorphProps extends Omit<React.HTMLAttributes<HTMLFormElement>, "onSubmit"> {
  /** Aantal cijfers van de code. */
  length?: number;
  /** Controleert het wachtwoord. false = fout. Laat weg: elk niet-leeg wachtwoord is goed. */
  onPasswordSubmit?: (password: string) => Uitkomst;
  /** Controleert de code. false = fout. Laat weg: elke volledige code is goed. */
  onVerify?: (code: string) => Uitkomst;
  onStepChange?: (step: PasswordMorphStep) => void;
  texts?: Partial<PasswordMorphTexts>;
}

/**
 * PasswordMorph — tweestapsaanmelding in één veld. Na het wachtwoord vallen de bolletjes
 * uiteen in losse vakjes voor de verificatiecode; een juiste code eindigt in een groen vinkje.
 */
export const PasswordMorph = React.forwardRef<HTMLFormElement, PasswordMorphProps>(function PasswordMorph(
  { length = 6, onPasswordSubmit, onVerify, onStepChange, texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const id = React.useId();
  const [stap, setStapRaw] = React.useState<PasswordMorphStep>("password");
  const [pw, setPw] = React.useState("");
  const [code, setCode] = React.useState("");
  const [fout, setFout] = React.useState<string | null>(null);
  const [bezig, setBezig] = React.useState(false);
  const codeRef = React.useRef<HTMLInputElement>(null);
  const pwRef = React.useRef<HTMLInputElement>(null);
  const setStap = (s: PasswordMorphStep) => {
    setStapRaw(s);
    onStepChange?.(s);
  };

  React.useEffect(() => {
    if (stap === "code") codeRef.current?.focus();
  }, [stap]);

  const controleer = async (c: string) => {
    setStap("verifying");
    const ok = (await onVerify?.(c)) !== false;
    if (ok) {
      setStap("verified");
    } else {
      setFout(t.wrongCode);
      setCode("");
      setStap("code");
    }
  };

  return (
    <form
      ref={ref}
      className={cn("lui-pwmorph", className)}
      data-step={stap}
      data-error={fout ? "" : undefined}
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (stap !== "password" || !pw || bezig) return;
        setBezig(true);
        const ok = (await onPasswordSubmit?.(pw)) !== false;
        setBezig(false);
        if (ok) {
          setFout(null);
          setStap("code");
        } else {
          setFout(t.wrongPassword);
          pwRef.current?.focus();
        }
      }}
      {...rest}
    >
      {stap === "password" ? (
        <>
          <label htmlFor={`${id}-pw`} className="lui-pwmorph-label">{t.password}</label>
          <div className="lui-pwmorph-row">
            <input
              ref={pwRef}
              id={`${id}-pw`}
              type="password"
              className="lui-pwmorph-pw"
              value={pw}
              autoComplete="current-password"
              aria-invalid={fout ? true : undefined}
              aria-describedby={fout ? `${id}-msg` : undefined}
              onChange={(e) => { setPw(e.target.value); setFout(null); }}
            />
            <button type="submit" className="lui-pwmorph-go" aria-label={t.submit} disabled={!pw || bezig}>
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </>
      ) : stap === "verified" ? (
        <div className="lui-pwmorph-done" role="status">
          <span className="lui-pwmorph-check"><Icon name="check" size={22} /></span>
          <strong>{t.verified}</strong>
        </div>
      ) : (
        <>
          <label htmlFor={`${id}-code`} className="lui-pwmorph-label">{t.code}</label>
          <div className="lui-pwmorph-boxes" style={{ "--n": length } as React.CSSProperties}>
            <input
              ref={codeRef}
              id={`${id}-code`}
              className="lui-pwmorph-hidden"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={length}
              value={code}
              disabled={stap === "verifying"}
              aria-invalid={fout ? true : undefined}
              aria-describedby={`${id}-msg`}
              onChange={(e) => {
                const c = e.target.value.replace(/\D/g, "").slice(0, length);
                setCode(c);
                setFout(null);
                if (c.length === length) void controleer(c);
              }}
            />
            {Array.from({ length }, (_, i) => (
              <span
                key={i}
                className="lui-pwmorph-box"
                aria-hidden="true"
                data-filled={code[i] ? "" : undefined}
                data-active={i === Math.min(code.length, length - 1) && stap === "code" ? "" : undefined}
                style={{ "--i": i, "--off": `${(length - 1) / 2 - i}` } as React.CSSProperties}
                onClick={() => codeRef.current?.focus()}
              >
                {code[i] ?? ""}
              </span>
            ))}
          </div>
          <button type="button" className="lui-pwmorph-back" onClick={() => { setCode(""); setFout(null); setStap("password"); }}>
            {t.back}
          </button>
        </>
      )}
      {stap !== "verified" ? (
        <p id={`${id}-msg`} className="lui-pwmorph-msg" aria-live="polite">
          {fout ?? (stap === "verifying" ? t.verifying : stap === "code" ? t.codeHint : "")}
        </p>
      ) : null}
    </form>
  );
});
