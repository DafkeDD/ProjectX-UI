"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div className={cn("lui-pwd", className)} data-score={score}>
      <label className="lui-pwd-label" htmlFor={veldId}>
        {t.label}
      </label>
      <div className="lui-pwd-field">
        <input
          ref={ref}
          id={veldId}
          type={zicht ? "text" : "password"}
          className="lui-pwd-input"
          value={waarde}
          autoComplete="new-password"
          aria-describedby={lijstId}
          onChange={(event) => {
            onChange?.(event);
            setWaarde(event.target.value);
          }}
          {...rest}
        />
        <button type="button" className="lui-pwd-eye" aria-label={zicht ? t.hide : t.show} aria-pressed={zicht} onClick={() => setZicht((z) => !z)}>
          <Icon name={zicht ? "eyeOff" : "eye"} size={17} />
        </button>
      </div>
      <div className="lui-pwd-box" id={lijstId}>
        <p className="lui-pwd-intro">{t.intro}</p>
        <ul className="lui-pwd-rules">
          {rules.map((r, i) => (
            <li key={r.label} data-ok={gehaald[i] ? "" : undefined}>
              <Icon name={gehaald[i] ? "check" : "x"} size={13} />
              <span>{r.label}</span>
            </li>
          ))}
        </ul>
        <div className="lui-pwd-meter-row">
          <span>{t.strength}</span>
          <span className="lui-pwd-level" aria-live="polite">{niveau}</span>
        </div>
        <div className="lui-pwd-meter" role="meter" aria-label={t.strength} aria-valuemin={0} aria-valuemax={4} aria-valuenow={score} aria-valuetext={niveau || undefined}>
          <span style={{ width: `${score * 25}%` }} />
        </div>
      </div>
    </div>
  );
});
