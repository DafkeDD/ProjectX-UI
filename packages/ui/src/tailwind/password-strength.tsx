"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface PasswordRule {
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordStrengthTexts {
  label: string;
  intro: string;
  strength: string;
  levels: [string, string, string, string];
  show: string;
  hide: string;
}

export interface PasswordStrengthProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Eigen regels; standaard hoofd- en kleine letters, cijfer, speciaal teken en 8 tekens. */
  rules?: PasswordRule[];
  texts?: Partial<PasswordStrengthTexts>;
}

const NL: PasswordStrengthTexts = {
  label: "Wachtwoord",
  intro: "Je wachtwoord moet bevatten",
  strength: "Sterkte",
  levels: ["Zwak", "Matig", "Goed", "Sterk"],
  show: "Wachtwoord tonen",
  hide: "Wachtwoord verbergen",
};

export const DEFAULT_PASSWORD_RULES: PasswordRule[] = [
  { label: "Kleine letter en hoofdletter", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "Een cijfer (0-9)", test: (v) => /\d/.test(v) },
  { label: "Een speciaal teken (!@#$%^&*)", test: (v) => /[^A-Za-z0-9]/.test(v) },
  { label: "Minstens 8 tekens", test: (v) => v.length >= 8 },
];

/**
 * PasswordStrength — wachtwoordveld met oogje, een lijst regels die één voor één afvinken en
 * een sterktebalk die van rood naar groen kleurt. Effen kleuren, geen verloop.
 */
export const PasswordStrength = React.forwardRef<HTMLInputElement, PasswordStrengthProps>(function PasswordStrength(
  { value, defaultValue = "", onValueChange, rules = DEFAULT_PASSWORD_RULES, texts, className, id, onChange, ...rest },
  ref
) {
  const t = { ...NL, ...texts };
  const [waarde, setWaarde] = useControllableState<string>({ value, defaultValue, onChange: onValueChange });
  const [zicht, setZicht] = React.useState(false);
  const eigenId = React.useId();
  const veldId = id ?? eigenId;
  const lijstId = `${veldId}-regels`;
  const gehaald = rules.map((r) => r.test(waarde));
  const aantal = gehaald.filter(Boolean).length;
  const score = waarde ? Math.max(1, Math.round((aantal / rules.length) * 4)) : 0;
  const niveau = score === 0 ? "" : t.levels[score - 1];

  return (
    <div className={cn("[--lui-pwd-kleur:var(--text-3)] grid gap-[6px] w-full max-w-[360px] text-text data-[score=1]:[--lui-pwd-kleur:var(--red)] data-[score=2]:[--lui-pwd-kleur:var(--amber)] data-[score=3]:[--lui-pwd-kleur:var(--blue)] data-[score=4]:[--lui-pwd-kleur:var(--green)]", className)} data-score={score}>
      <label className="text-sm font-semibold text-accent-active" htmlFor={veldId}>
        {t.label}
      </label>
      <div className="relative flex items-center border-b-[2px] border-solid border-b-border [transition:border-color_var(--dur)_var(--ease)] focus-within:border-accent">
        <input
          ref={ref}
          id={veldId}
          type={zicht ? "text" : "password"}
          className="flex-1 min-w-0 h-[38px] py-0 px-[4px] border-0 bg-transparent text-text text-[length:var(--fs-base,_15px)] tracking-[.04em] outline-none"
          value={waarde}
          autoComplete="new-password"
          aria-describedby={lijstId}
          onChange={(event) => {
            onChange?.(event);
            setWaarde(event.target.value);
          }}
          {...rest}
        />
        <button type="button" className="grid place-items-center w-[32px] h-[32px] p-0 border-0 rounded-md bg-transparent text-accent cursor-pointer focus-visible:outline-none focus-visible:shadow-ring" aria-label={zicht ? t.hide : t.show} aria-pressed={zicht} onClick={() => setZicht((z) => !z)}>
          <Icon name={zicht ? "eyeOff" : "eye"} size={17} />
        </button>
      </div>
      <div className="grid gap-[8px] mt-[8px] p-[14px] rounded-lg bg-surface-2 text-[13px]" id={lijstId}>
        <p className="m-0 font-semibold">{t.intro}</p>
        <ul className="list-none m-0 p-0 grid gap-[4px] [&_li]:flex [&_li]:items-center [&_li]:gap-[8px] [&_li]:text-text-3 [&_li]:[transition:color_var(--dur)_var(--ease)] [&_li[data-ok]]:text-text [&_li_svg]:flex-none [&_li_svg]:[transition:transform_var(--dur)_var(--ease-pop)] [&_li[data-ok]_svg]:text-green [&_li[data-ok]_svg]:[transform:scale(1.15)] motion-reduce:[&_li_svg]:[transition:none]">
          {rules.map((r, i) => (
            <li key={r.label} data-ok={gehaald[i] ? "" : undefined}>
              <Icon name={gehaald[i] ? "check" : "x"} size={13} />
              <span>{r.label}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between mt-[4px] font-semibold">
          <span>{t.strength}</span>
          <span className="text-[color:var(--lui-pwd-kleur)] [transition:color_var(--dur)_var(--ease)]" aria-live="polite">{niveau}</span>
        </div>
        <div className="h-[4px] rounded-[99px] bg-surface-3 overflow-hidden [&_span]:block [&_span]:h-full [&_span]:rounded-[inherit] [&_span]:bg-[color:var(--lui-pwd-kleur)] [&_span]:[transition:width_.4s_var(--ease-out),_background_var(--dur)_var(--ease)] motion-reduce:[&_span]:[transition:none]" role="meter" aria-label={t.strength} aria-valuemin={0} aria-valuemax={4} aria-valuenow={score} aria-valuetext={niveau || undefined}>
          <span style={{ width: `${score * 25}%` }} />
        </div>
      </div>
    </div>
  );
});
