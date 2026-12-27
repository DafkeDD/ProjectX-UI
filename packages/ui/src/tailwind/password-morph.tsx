"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-pwmorph grid gap-[8px] w-full max-w-[340px]", className)}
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
          <label htmlFor={`${id}-pw`} className="text-[13px] font-semibold text-text-2">{t.password}</label>
          <div className="flex gap-[8px]">
            <input
              ref={pwRef}
              id={`${id}-pw`}
              type="password"
              className="flex-1 min-w-0 h-[48px] py-0 px-[14px] rounded-md border border-solid border-border-strong bg-surface text-text text-[18px] tracking-[.2em] outline-none [transition:border-color_var(--dur),_box-shadow_var(--dur)] focus:border-accent focus:shadow-ring [.ui-pwmorph[data-error]_&]:border-red"
              value={pw}
              autoComplete="current-password"
              aria-invalid={fout ? true : undefined}
              aria-describedby={fout ? `${id}-msg` : undefined}
              onChange={(e) => { setPw(e.target.value); setFout(null); }}
            />
            <button type="submit" className="grid place-items-center w-[48px] h-[48px] flex-none border-0 rounded-md bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur),_opacity_var(--dur)] hover:bg-accent-hover disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" aria-label={t.submit} disabled={!pw || bezig}>
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </>
      ) : stap === "verified" ? (
        <div className="flex items-center justify-center gap-[10px] h-[52px] text-green text-[16px] [animation:lui-pwmorph-in_.4s_var(--ease-pop)] motion-reduce:[animation:none]!" role="status">
          <span className="grid place-items-center w-[36px] h-[36px] rounded-full bg-green text-[color:#fff]"><Icon name="check" size={22} /></span>
          <strong>{t.verified}</strong>
        </div>
      ) : (
        <>
          <label htmlFor={`${id}-code`} className="text-[13px] font-semibold text-text-2">{t.code}</label>
          <div className="relative grid grid-cols-[repeat(var(--n),_1fr)] gap-[8px] [.ui-pwmorph[data-error]_&]:[animation:lui-pwmorph-schud_.4s_var(--ease-out)] motion-reduce:[.ui-pwmorph[data-error]_&]:[animation:none]!" style={{ "--n": length } as React.CSSProperties}>
            <input
              ref={codeRef}
              id={`${id}-code`}
              className="absolute inset-0 w-full h-full opacity-[0] text-[16px] [caret-color:transparent]"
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
                className="relative grid place-items-center h-[52px] rounded-md border border-solid border-border-strong bg-surface text-text text-[20px] font-bold tabular-nums pointer-events-none [animation:lui-pwmorph-splits_.5s_var(--ease-out)_both] [animation-delay:calc(var(--i)_*_30ms)] [transition:border-color_var(--dur),_background_var(--dur)] data-[active]:border-accent data-[active]:shadow-ring data-[filled]:bg-surface-2 data-[filled]:[animation:lui-pwmorph-tik_.2s_var(--ease-pop)] [.ui-pwmorph[data-step='verifying']_&]:border-accent [.ui-pwmorph[data-step='verifying']_&]:[animation:lui-pwmorph-golf_.9s_ease-in-out_infinite] [.ui-pwmorph[data-step='verifying']_&]:[animation-delay:calc(var(--i)_*_80ms)] [.ui-pwmorph[data-error]_&]:border-red motion-reduce:[animation:none]!"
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
          <button type="button" className="[justify-self:start] border-0 p-0 bg-none text-text-3 text-[12.5px] cursor-pointer [text-decoration:underline] hover:text-text" onClick={() => { setCode(""); setFout(null); setStap("password"); }}>
            {t.back}
          </button>
        </>
      )}
      {stap !== "verified" ? (
        <p id={`${id}-msg`} className="m-0 min-h-[1.2em] text-[12.5px] text-text-3 [.ui-pwmorph[data-error]_&]:text-red" aria-live="polite">
          {fout ?? (stap === "verifying" ? t.verifying : stap === "code" ? t.codeHint : "")}
        </p>
      ) : null}
    </form>
  );
});
