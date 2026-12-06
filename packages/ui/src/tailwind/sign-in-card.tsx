"use client";
import * as React from "react";
import { cn } from "./tw";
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
          className="grid place-items-center w-[26px] h-[26px] mr-[-4px] p-0 border-0 rounded-sm bg-transparent text-text-3 cursor-pointer hover:text-text hover:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring"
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
    <div ref={ref} className={cn("[container-type:inline-size] w-full max-w-[820px] border border-solid border-border rounded-2xl overflow-hidden bg-surface text-text shadow-lg motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", hideAside && "ui-signin-solo max-w-[420px]", className)} data-mode={mode} {...rest}>
      <div className="grid grid-cols-[minmax(0,_1fr)_minmax(0,_1.05fr)] min-h-[460px] [.ui-signin-solo_&]:grid-cols-[1fr] [.ui-signin-solo_&]:min-h-0 [@container(max-width:_640px)]:grid-cols-[1fr] [@container(max-width:_640px)]:min-h-0">
      {!hideAside && (
        <div className="relative isolate overflow-hidden flex flex-col justify-between gap-[24px] p-[22px] bg-[color:var(--sidebar-ink)] text-[color:var(--sidebar-ink-text)] [@container(max-width:_640px)]:gap-[16px] [@container(max-width:_640px)]:p-[18px]">
          <span className="absolute z-[-1] inset-0 pointer-events-none [background:radial-gradient(55%_40%_at_55%_48%,_color-mix(in_srgb,_var(--amber)_22%,_transparent),_transparent_70%),_radial-gradient(60%_45%_at_20%_100%,_color-mix(in_srgb,_var(--accent)_22%,_transparent),_transparent_70%)]" aria-hidden="true" />
          {aside ?? (
            <>
              <div className="flex items-center justify-between gap-[12px]">
                <span className="inline-flex items-center gap-[8px] text-[10.5px] font-[650] tracking-[.14em] uppercase text-[color:var(--sidebar-ink-strong)]">
                  <span className="w-[6px] h-[6px] rounded-full bg-amber shadow-[0_0_8px_var(--amber)]" aria-hidden="true" />
                  {brand}
                </span>
                {edition && <span className="text-[10.5px] tracking-[.12em] uppercase text-[color:var(--sidebar-ink-dim)]">{edition}</span>}
              </div>
              <div className="grid gap-[4px] p-[16px] max-w-[290px] border border-solid border-[color:var(--sidebar-ink-border)] rounded-lg bg-[color:color-mix(in_srgb,_var(--sidebar-ink-strong)_6%,_transparent)] shadow-[0_12px_30px_color-mix(in_srgb,_var(--text)_20%,_transparent)] [backdrop-filter:blur(6px)] [@container(max-width:_640px)]:max-w-[none]" aria-hidden="true">
                <div className="flex items-center justify-between gap-[8px] mb-[14px] text-[10px] font-[650] tracking-[.14em] uppercase">
                  <span>{brand}</span>
                  <span className="py-[2px] px-[8px] rounded-full border border-solid border-[color:color-mix(in_srgb,_var(--amber)_45%,_transparent)] text-amber text-[9px]">{mode === "signup" ? t.signUpEyebrow : cardLabel}</span>
                </div>
                <span key={mode === "signup" && naam ? "naam" : "vast"} className="text-lg font-[650] text-[color:var(--sidebar-ink-strong)] overflow-hidden text-ellipsis whitespace-nowrap [animation:lui-signin-in_var(--dur-slow)_var(--ease)]">
                  {(mode === "signup" && naam.trim()) || cardName}
                </span>
                <span className="[justify-self:end] w-[6px] h-[6px] mt-[6px] rounded-full bg-amber" />
              </div>
              <div className="">
                <p className="m-0 text-xl font-bold tracking-[-0.01em] text-[color:var(--sidebar-ink-strong)]">{headline}</p>
                {tagline && <p className="m-[4px_0_0] text-sm text-[color:var(--sidebar-ink-dim)]">{tagline}</p>}
              </div>
            </>
          )}
        </div>
      )}

      <form ref={formRef} className="flex flex-col justify-center gap-[16px] py-[28px] px-[30px] [@container(max-width:_640px)]:p-[22px_20px_24px]" noValidate onSubmit={verstuur} aria-labelledby={titelId}>
        {mode !== "forgot" && (
          <Segmented
            className="self-start"
            size="sm"
            value={mode}
            onValueChange={(v) => wissel(v as SignInCardMode)}
            options={[
              { value: "signin", label: t.signInTab },
              { value: "signup", label: t.signUpTab },
            ]}
          />
        )}
        <div key={mode} className="flex flex-col [animation:lui-signin-in_var(--dur-slow)_var(--ease)]">
          <p className="m-[0_0_4px] text-[10.5px] font-bold tracking-[.12em] uppercase text-text-2">{kop[0]}</p>
          <h3 id={titelId} className="m-0 text-xl font-bold tracking-[-0.015em]">{kop[1]}</h3>
          <p className="m-[4px_0_0] text-sm text-text-3">{kop[2]}</p>

          {mode === "forgot" && verstuurd ? (
            <p className="flex items-start gap-[8px] m-[16px_0_0] py-[10px] px-[12px] rounded-md text-sm bg-green-tint text-text border border-solid border-green-border [&_svg]:flex-none [&_svg]:mt-[2px] [&_svg]:text-green" role="status">
              <Icon name="mail" size={16} />
              {t.resetSent(email.trim())}
            </p>
          ) : (
            <div className="grid gap-[14px] mt-[18px]">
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
                      <button type="button" className="p-0 border-0 bg-transparent text-xs text-text-2 cursor-pointer rounded-xs hover:text-text hover:[text-decoration:underline] hover:[text-underline-offset:3px] focus-visible:outline-none focus-visible:shadow-ring" onClick={() => wissel("forgot")}>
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
                  <div className="ui-signin-strength flex items-center gap-[10px] mt-[-6px] min-h-[14px]" data-level={kracht} aria-live="polite">
                    <span className="flex-1 grid grid-cols-[repeat(4,_1fr)] gap-[4px] [&_i]:h-[3px] [&_i]:rounded-full [&_i]:bg-surface-3 [&_i]:[transition:background_var(--dur)_var(--ease)] [.ui-signin-strength[data-level='1']_&]:[&_i:nth-child(-n+1)]:bg-red [.ui-signin-strength[data-level='2']_&]:[&_i:nth-child(-n+2)]:bg-amber [.ui-signin-strength[data-level='3']_&]:[&_i:nth-child(-n+3)]:bg-blue [.ui-signin-strength[data-level='4']_&]:[&_i]:bg-green" aria-hidden="true">
                      <i /><i /><i /><i />
                    </span>
                    <span className="min-w-[44px] text-xs text-text-3 text-right">{kracht > 0 ? t.strength[kracht - 1] : ""}</span>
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
            <p className="flex items-start gap-[8px] m-[16px_0_0] py-[10px] px-[12px] rounded-md text-sm bg-red-tint text-red border border-solid border-red-border [&_svg]:flex-none [&_svg]:mt-[2px]" role="alert">
              <Icon name="alertCircle" size={15} />
              {algemeen}
            </p>
          )}

          {!(mode === "forgot" && verstuurd) && (
            <button type="submit" className="inline-flex items-center justify-center gap-[8px] h-[42px] mt-[20px] border-0 rounded-md cursor-pointer bg-text text-surface text-sm font-[650] [transition:opacity_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:opacity-[.9] active:[transform:scale(.985)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default disabled:opacity-[.75]" disabled={bezig} aria-busy={bezig || undefined}>
              {bezig && <span className="w-[14px] h-[14px] rounded-full border-[2px] border-solid border-[color:color-mix(in_srgb,_var(--surface)_35%,_transparent)] border-t-surface [animation:lui-signin-spin_.7s_linear_infinite]" aria-hidden="true" />}
              {mode === "signin" ? t.signIn : mode === "signup" ? t.signUp : t.sendReset}
              {!bezig && <Icon name="arrowRight" size={15} />}
            </button>
          )}

          {mode === "forgot" && (
            <p className="m-[14px_0_0] text-sm text-text-3 text-center">
              {!verstuurd && <>{t.remembered} </>}
              <button type="button" className="p-0 border-0 bg-transparent cursor-pointer rounded-xs hover:text-text hover:[text-decoration:underline] hover:[text-underline-offset:3px] focus-visible:outline-none focus-visible:shadow-ring [font-size:inherit] font-[650] text-text" onClick={() => wissel("signin")}>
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
