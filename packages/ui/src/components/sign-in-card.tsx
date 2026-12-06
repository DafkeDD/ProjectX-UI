"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";
import { Field } from "./field";
import { Input } from "./input";
import { Checkbox } from "./checkbox";
import { Segmented } from "./segmented";

export type SignInCardMode = "signin" | "signup" | "forgot";

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}
export interface SignUpValues {
  name: string;
  email: string;
  password: string;
}

/** Een handler mag true/niets (gelukt), false (algemene fout) of een eigen foutmelding teruggeven. */
export type SignInResult = boolean | string | void;

export interface SignInCardTexts {
  signInTab: string;
  signUpTab: string;
  signInEyebrow: React.ReactNode;
  signInTitle: React.ReactNode;
  signInSub: React.ReactNode;
  signUpEyebrow: React.ReactNode;
  signUpTitle: React.ReactNode;
  signUpSub: React.ReactNode;
  forgotEyebrow: React.ReactNode;
  forgotTitle: React.ReactNode;
  forgotSub: React.ReactNode;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  passwordPlaceholder: string;
  confirm: string;
  confirmPlaceholder: string;
  forgotLink: React.ReactNode;
  remember: React.ReactNode;
  signIn: React.ReactNode;
  signUp: React.ReactNode;
  sendReset: React.ReactNode;
  resetSent: (email: string) => React.ReactNode;
  backToSignIn: React.ReactNode;
  remembered: React.ReactNode;
  show: string;
  hide: string;
  strength: [string, string, string, string];
  errorRequired: string;
  errorEmail: string;
  errorShort: string;
  errorMatch: string;
  errorFailed: string;
}

const NL: SignInCardTexts = {
  signInTab: "Aanmelden",
  signUpTab: "Account maken",
  signInEyebrow: "Welkom terug",
  signInTitle: "Meld je aan om verder te gaan.",
  signInSub: "Vul je gegevens in om je account te openen.",
  signUpEyebrow: "Nieuw account",
  signUpTitle: "Maak je eigen plek.",
  signUpSub: "Begin met een paar rustige gegevens.",
  forgotEyebrow: "Account herstellen",
  forgotTitle: "We helpen je terug.",
  forgotSub: "Vul je e-mailadres in, dan sturen we je een link.",
  name: "Volledige naam",
  namePlaceholder: "Clara Vance",
  email: "E-mailadres",
  emailPlaceholder: "clara@voorbeeld.be",
  password: "Wachtwoord",
  passwordPlaceholder: "Je wachtwoord",
  confirm: "Bevestig wachtwoord",
  confirmPlaceholder: "Nog een keer",
  forgotLink: "Wachtwoord vergeten?",
  remember: "Onthoud mij",
  signIn: "Aanmelden",
  signUp: "Account maken",
  sendReset: "Stuur herstellink",
  resetSent: (email) => `Als ${email} bij ons bekend is, staat er een link in je mailbox.`,
  backToSignIn: "Terug naar aanmelden",
  remembered: "Toch nog geweten?",
  show: "Wachtwoord tonen",
  hide: "Wachtwoord verbergen",
  strength: ["Zwak", "Matig", "Goed", "Sterk"],
  errorRequired: "Vul dit veld in.",
  errorEmail: "Dit is geen geldig e-mailadres.",
  errorShort: "Minstens 8 tekens.",
  errorMatch: "De wachtwoorden zijn niet gelijk.",
  errorFailed: "Dat lukte niet. Controleer je gegevens en probeer opnieuw.",
};

export interface SignInCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  mode?: SignInCardMode;
  defaultMode?: SignInCardMode;
  onModeChange?: (mode: SignInCardMode) => void;
  onSignIn?: (values: SignInValues) => SignInResult | Promise<SignInResult>;
  onSignUp?: (values: SignUpValues) => SignInResult | Promise<SignInResult>;
  onResetPassword?: (email: string) => SignInResult | Promise<SignInResult>;
  /** Eigen inhoud voor het donkere paneel; laat weg voor het standaardpaneel met lidkaart. */
  aside?: React.ReactNode;
  /** Zet het paneel uit: alleen het formulier. */
  hideAside?: boolean;
  /** Merk linksboven in het paneel. */
  brand?: React.ReactNode;
  /** Klein label rechtsboven in het paneel, bv. "Nr. 08". */
  edition?: React.ReactNode;
  /** Grote regel onderaan het paneel. */
  headline?: React.ReactNode;
  tagline?: React.ReactNode;
  /** Bovenregel op de lidkaart. */
  cardLabel?: React.ReactNode;
  /** Naam op de lidkaart tot er een naam wordt getypt. */
  cardName?: React.ReactNode;
  /** Laat "Wachtwoord vergeten?" weg. */
  hideForgot?: boolean;
  texts?: Partial<SignInCardTexts>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sterkte 0–4: lengte, hoofd- en kleine letters, cijfers, tekens. */
function sterkte(wachtwoord: string) {
  if (!wachtwoord) return 0;
  let punten = 0;
  if (wachtwoord.length >= 8) punten++;
  if (wachtwoord.length >= 12) punten++;
  if (/[a-z]/.test(wachtwoord) && /[A-Z]/.test(wachtwoord)) punten++;
  if (/\d/.test(wachtwoord) && /[^A-Za-z0-9]/.test(wachtwoord)) punten++;
  return Math.max(1, punten);
}

function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete,
  texts,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  texts: SignInCardTexts;
}) {
  const [zichtbaar, setZichtbaar] = React.useState(false);
  return (
    <Input
      type={zichtbaar ? "text" : "password"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      suffix={
        <button
          type="button"
          className="lui-signin-eye"
          aria-label={zichtbaar ? texts.hide : texts.show}
          aria-pressed={zichtbaar}
          onClick={() => setZichtbaar((v) => !v)}
        >
          <Icon name={zichtbaar ? "eyeOff" : "eye"} size={15} />
        </button>
      }
    />
  );
}

/**
 * SignInCard — aanmelden, account maken en wachtwoord vergeten in één kaart. Links een donker
 * paneel met een lidkaart die je naam overneemt, rechts het formulier met controle per veld.
 */
export const SignInCard = React.forwardRef<HTMLDivElement, SignInCardProps>(function SignInCard(
  {
    mode: modeProp,
    defaultMode = "signin",
    onModeChange,
    onSignIn,
    onSignUp,
    onResetPassword,
    aside,
    hideAside,
    brand = "ProjectX",
    edition,
    headline = "Rustig beginnen.",
    tagline = "Gemaakt voor de momenten die tellen.",
    cardLabel = "Lid",
    cardName = "Welkom",
    hideForgot,
    texts: textsProp,
    className,
    ...rest
  },
  ref
) {
  const t = { ...NL, ...textsProp };
  const [mode, setMode] = useControllableState<SignInCardMode>({ value: modeProp, defaultValue: defaultMode, onChange: onModeChange });
  const [naam, setNaam] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [wachtwoord, setWachtwoord] = React.useState("");
  const [herhaal, setHerhaal] = React.useState("");
  const [onthoud, setOnthoud] = React.useState(false);
  const [fouten, setFouten] = React.useState<Record<string, string>>({});
  const [algemeen, setAlgemeen] = React.useState("");
  const [bezig, setBezig] = React.useState(false);
  const [verstuurd, setVerstuurd] = React.useState(false);
  const titelId = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);

  function wissel(next: SignInCardMode) {
    setFouten({});
    setAlgemeen("");
    setVerstuurd(false);
    setMode(next);
  }

  function controleer() {
    const f: Record<string, string> = {};
    if (mode === "signup" && !naam.trim()) f.naam = t.errorRequired;
    if (!email.trim()) f.email = t.errorRequired;
    else if (!EMAIL.test(email.trim())) f.email = t.errorEmail;
    if (mode !== "forgot") {
      if (!wachtwoord) f.wachtwoord = t.errorRequired;
      else if (mode === "signup" && wachtwoord.length < 8) f.wachtwoord = t.errorShort;
    }
    if (mode === "signup" && herhaal !== wachtwoord) f.herhaal = herhaal ? t.errorMatch : t.errorRequired;
    return f;
  }

  async function verstuur(event: React.FormEvent) {
    event.preventDefault();
    if (bezig) return;
    const f = controleer();
    setFouten(f);
    setAlgemeen("");
    if (Object.keys(f).length) {
      // Focus naar het eerste foute veld.
      window.requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLInputElement>("[aria-invalid='true']")?.focus()
      );
      return;
    }
    setBezig(true);
    let uitkomst: SignInResult;
    try {
      if (mode === "signin") uitkomst = await onSignIn?.({ email: email.trim(), password: wachtwoord, remember: onthoud });
      else if (mode === "signup") uitkomst = await onSignUp?.({ name: naam.trim(), email: email.trim(), password: wachtwoord });
      else uitkomst = await onResetPassword?.(email.trim());
    } catch {
      uitkomst = false;
    }
    setBezig(false);
    if (uitkomst === false || typeof uitkomst === "string") {
      setAlgemeen(typeof uitkomst === "string" ? uitkomst : t.errorFailed);
      return;
    }
    if (mode === "forgot") setVerstuurd(true);
  }

  const kracht = sterkte(wachtwoord);
  const kop =
    mode === "signin"
      ? [t.signInEyebrow, t.signInTitle, t.signInSub]
      : mode === "signup"
        ? [t.signUpEyebrow, t.signUpTitle, t.signUpSub]
        : [t.forgotEyebrow, t.forgotTitle, t.forgotSub];

  return (
    <div ref={ref} className={cn("lui-signin", hideAside && "lui-signin-solo", className)} data-mode={mode} {...rest}>
      <div className="lui-signin-inner">
      {!hideAside && (
        <div className="lui-signin-aside">
          <span className="lui-signin-glow" aria-hidden="true" />
          {aside ?? (
            <>
              <div className="lui-signin-top">
                <span className="lui-signin-brand">
                  <span className="lui-signin-dot" aria-hidden="true" />
                  {brand}
                </span>
                {edition && <span className="lui-signin-edition">{edition}</span>}
              </div>
              <div className="lui-signin-member" aria-hidden="true">
                <div className="lui-signin-member-row">
                  <span>{brand}</span>
                  <span className="lui-signin-member-badge">{mode === "signup" ? t.signUpEyebrow : cardLabel}</span>
                </div>
                <span key={mode === "signup" && naam ? "naam" : "vast"} className="lui-signin-member-name">
                  {(mode === "signup" && naam.trim()) || cardName}
                </span>
                <span className="lui-signin-member-chip" />
              </div>
              <div className="lui-signin-bottom">
                <p className="lui-signin-headline">{headline}</p>
                {tagline && <p className="lui-signin-tagline">{tagline}</p>}
              </div>
            </>
          )}
        </div>
      )}

      <form ref={formRef} className="lui-signin-form" noValidate onSubmit={verstuur} aria-labelledby={titelId}>
        {mode !== "forgot" && (
          <Segmented
            className="lui-signin-tabs"
            size="sm"
            value={mode}
            onValueChange={(v) => wissel(v as SignInCardMode)}
            options={[
              { value: "signin", label: t.signInTab },
              { value: "signup", label: t.signUpTab },
            ]}
          />
        )}
        <div key={mode} className="lui-signin-view">
          <p className="lui-signin-eyebrow">{kop[0]}</p>
          <h3 id={titelId} className="lui-signin-title">{kop[1]}</h3>
          <p className="lui-signin-sub">{kop[2]}</p>

          {mode === "forgot" && verstuurd ? (
            <p className="lui-signin-sent" role="status">
              <Icon name="mail" size={16} />
              {t.resetSent(email.trim())}
            </p>
          ) : (
            <div className="lui-signin-fields">
              {mode === "signup" && (
                <Field label={t.name} error={fouten.naam}>
                  <Input value={naam} onChange={(e) => setNaam(e.target.value)} placeholder={t.namePlaceholder} autoComplete="name" />
                </Field>
              )}
              <Field label={t.email} error={fouten.email}>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  autoComplete="email"
                />
              </Field>
              {mode !== "forgot" && (
                <Field
                  label={t.password}
                  error={fouten.wachtwoord}
                  labelAction={
                    mode === "signin" && !hideForgot ? (
                      <button type="button" className="lui-signin-link" onClick={() => wissel("forgot")}>
                        {t.forgotLink}
                      </button>
                    ) : undefined
                  }
                >
                  <PasswordInput
                    value={wachtwoord}
                    onChange={setWachtwoord}
                    placeholder={t.passwordPlaceholder}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    texts={t}
                  />
                </Field>
              )}
              {mode === "signup" && (
                <>
                  <div className="lui-signin-strength" data-level={kracht} aria-live="polite">
                    <span className="lui-signin-bars" aria-hidden="true">
                      <i /><i /><i /><i />
                    </span>
                    <span className="lui-signin-strength-text">{kracht > 0 ? t.strength[kracht - 1] : ""}</span>
                  </div>
                  <Field label={t.confirm} error={fouten.herhaal}>
                    <PasswordInput
                      value={herhaal}
                      onChange={setHerhaal}
                      placeholder={t.confirmPlaceholder}
                      autoComplete="new-password"
                      texts={t}
                    />
                  </Field>
                </>
              )}
              {mode === "signin" && (
                <Checkbox size="sm" label={t.remember} checked={onthoud} onChange={(e) => setOnthoud(e.target.checked)} />
              )}
            </div>
          )}

          {algemeen && (
            <p className="lui-signin-error" role="alert">
              <Icon name="alertCircle" size={15} />
              {algemeen}
            </p>
          )}

          {!(mode === "forgot" && verstuurd) && (
            <button type="submit" className="lui-signin-submit" disabled={bezig} aria-busy={bezig || undefined}>
              {bezig && <span className="lui-signin-spin" aria-hidden="true" />}
              {mode === "signin" ? t.signIn : mode === "signup" ? t.signUp : t.sendReset}
              {!bezig && <Icon name="arrowRight" size={15} />}
            </button>
          )}

          {mode === "forgot" && (
            <p className="lui-signin-foot">
              {!verstuurd && <>{t.remembered} </>}
              <button type="button" className="lui-signin-link lui-signin-link-strong" onClick={() => wissel("signin")}>
                {t.backToSignIn}
              </button>
            </p>
          )}
        </div>
      </form>
      </div>
    </div>
  );
});
