"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export type AuthSliderMode = "signin" | "signup";

export interface AuthSliderTexts {
  /** Paneel naast het aanmeldformulier. */
  signInPanelTitle: React.ReactNode;
  signInPanelText: React.ReactNode;
  /** Knop in het paneel die naar "account maken" schuift. */
  toSignUp: React.ReactNode;
  /** Paneel naast het formulier "account maken". */
  signUpPanelTitle: React.ReactNode;
  signUpPanelText: React.ReactNode;
  /** Knop in het paneel die terug naar aanmelden schuift. */
  toSignIn: React.ReactNode;
  signInLabel: string;
  signUpLabel: string;
}

const NL: AuthSliderTexts = {
  signInPanelTitle: "Nieuw hier?",
  signInPanelText: "Maak in een paar tellen een account en houd alles op één plek bij.",
  toSignUp: "Account maken",
  signUpPanelTitle: "Welkom terug",
  signUpPanelText: "Meld je aan en ga verder waar je gebleven was.",
  toSignIn: "Aanmelden",
  signInLabel: "Aanmelden",
  signUpLabel: "Account maken",
};

export interface AuthSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  mode?: AuthSliderMode;
  defaultMode?: AuthSliderMode;
  onModeChange?: (mode: AuthSliderMode) => void;
  /** Het aanmeldformulier (links). */
  signIn: React.ReactNode;
  /** Het formulier om een account te maken (rechts). */
  signUp: React.ReactNode;
  /** Klein label bovenaan het paneel, bv. "Toegang · 01". */
  badge?: React.ReactNode;
  /** Regel onderaan het paneel, bv. "Versleutelde sessie · SSO". */
  panelFooter?: React.ReactNode;
  texts?: Partial<AuthSliderTexts>;
}

/**
 * AuthSlider — kaart met aanmelden en account maken naast elkaar. Een schuin gekleurd paneel
 * schuift over de kaart heen en bedekt telkens het formulier dat niet in gebruik is.
 * Je levert zelf de twee formulieren; de kaart regelt het schuiven, focus en toegankelijkheid.
 */
export const AuthSlider = React.forwardRef<HTMLDivElement, AuthSliderProps>(function AuthSlider(
  { mode: modeProp, defaultMode = "signin", onModeChange, signIn, signUp, badge, panelFooter, texts, className, ...rest },
  ref
) {
  const t = { ...NL, ...texts };
  const [mode, setMode] = useControllableState<AuthSliderMode>({ value: modeProp, defaultValue: defaultMode, onChange: onModeChange });
  const kanten = { signin: React.useRef<HTMLElement>(null), signup: React.useRef<HTMLElement>(null) };
  const gewisseld = React.useRef(false);

  // Na het wisselen gaat de focus naar het eerste veld van het formulier dat nu open ligt.
  React.useEffect(() => {
    if (!gewisseld.current) return;
    gewisseld.current = false;
    const kant = kanten[mode].current;
    const id = window.setTimeout(() => {
      kant?.querySelector<HTMLElement>("input, select, textarea, button")?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(id);
  }, [mode]);

  const wissel = (naar: AuthSliderMode) => {
    gewisseld.current = true;
    setMode(naar);
  };

  const kant = (welke: AuthSliderMode, inhoud: React.ReactNode) => {
    const open = mode === welke;
    return (
      <section
        ref={kanten[welke]}
        className="lui-authslider-side"
        data-side={welke}
        data-open={open ? "" : undefined}
        aria-label={welke === "signin" ? t.signInLabel : t.signUpLabel}
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        {inhoud}
      </section>
    );
  };

  return (
    <div ref={ref} className={cn("lui-authslider", className)} data-mode={mode} {...rest}>
      <div className="lui-authslider-inner">
        {kant("signin", signIn)}
        {kant("signup", signUp)}
        <div className="lui-authslider-panel">
          {badge && <span className="lui-authslider-badge">{badge}</span>}
          <div className="lui-authslider-copy">
            {(["signin", "signup"] as const).map((welke) => {
              const actief = mode === welke;
              return (
                <div
                  key={welke}
                  className="lui-authslider-copy-item"
                  data-active={actief ? "" : undefined}
                  aria-hidden={actief ? undefined : true}
                  inert={actief ? undefined : true}
                >
                  <h3 className="lui-authslider-title">{welke === "signin" ? t.signInPanelTitle : t.signUpPanelTitle}</h3>
                  <p className="lui-authslider-text">{welke === "signin" ? t.signInPanelText : t.signUpPanelText}</p>
                  <button
                    type="button"
                    className="lui-authslider-switch"
                    onClick={() => wissel(welke === "signin" ? "signup" : "signin")}
                  >
                    {welke === "signup" && <Icon name="arrowLeft" size={15} />}
                    {welke === "signin" ? t.toSignUp : t.toSignIn}
                    {welke === "signin" && <Icon name="arrowRight" size={15} />}
                  </button>
                </div>
              );
            })}
          </div>
          {panelFooter && <span className="lui-authslider-footer">{panelFooter}</span>}
        </div>
      </div>
    </div>
  );
});
