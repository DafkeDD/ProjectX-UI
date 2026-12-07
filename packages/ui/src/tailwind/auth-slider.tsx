"use client";
import * as React from "react";
import { cn } from "./tw";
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
        className="[grid-row:1] flex flex-col justify-center min-w-0 py-[36px] px-[34px] [transition:opacity_var(--dur-slow)_var(--ease),_transform_var(--dur-slow)_var(--ease-out)] data-[side=signin]:[grid-column:1] data-[side=signin]:pr-[calc(18px_+_var(--lui-authslider-slant))] data-[side=signup]:[grid-column:2] data-[side=signup]:pl-[calc(18px_+_var(--lui-authslider-slant))] [&:not([data-open])]:opacity-[0] [&[data-side='signin']:not([data-open])]:[transform:translateX(24px)] [&[data-side='signup']:not([data-open])]:[transform:translateX(-24px)] [@container(max-width:_620px)]:[grid-column:1] [@container(max-width:_620px)]:[grid-row:2] [@container(max-width:_620px)]:py-[24px] [@container(max-width:_620px)]:px-[22px] [@container(max-width:_620px)]:data-[side=signin]:[grid-column:1] [@container(max-width:_620px)]:data-[side=signin]:[grid-row:2] [@container(max-width:_620px)]:data-[side=signin]:py-[24px] [@container(max-width:_620px)]:data-[side=signin]:px-[22px] [@container(max-width:_620px)]:data-[side=signup]:[grid-column:1] [@container(max-width:_620px)]:data-[side=signup]:[grid-row:2] [@container(max-width:_620px)]:data-[side=signup]:py-[24px] [@container(max-width:_620px)]:data-[side=signup]:px-[22px] [@container(max-width:_620px)]:[&:not([data-open])]:hidden [@container(max-width:_620px)]:data-[open]:[animation:lui-authslider-in_var(--dur-slow)_var(--ease-out)]"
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
    <div ref={ref} className={cn("ui-authslider [--lui-authslider-slant:56px] w-full max-w-[860px] [container-type:inline-size] motion-reduce:[&_*]:[transition:none]! motion-reduce:[&_*]:[animation:none]!", className)} data-mode={mode} {...rest}>
      <div className="relative grid grid-cols-[1fr_1fr] min-h-[460px] overflow-hidden bg-surface border border-solid border-border rounded-xl shadow-md [@container(max-width:_620px)]:grid-cols-[1fr] [@container(max-width:_620px)]:grid-rows-[auto_1fr] [@container(max-width:_620px)]:min-h-0">
        {kant("signin", signIn)}
        {kant("signup", signUp)}
        <div className="absolute z-[1] top-0 bottom-0 left-0 w-[calc(50%_+_var(--lui-authslider-slant))] flex flex-col [padding:22px_34px_22px_calc(34px_+_var(--lui-authslider-slant))] bg-accent text-accent-fg [transform:translateX(calc(100%_-_2_*_var(--lui-authslider-slant)))] [clip-path:polygon(var(--lui-authslider-slant)_0,_100%_0,_100%_100%,_0_100%)] [transition:transform_.62s_var(--ease-out),_clip-path_.62s_var(--ease-out),_padding_.62s_var(--ease-out)] [.ui-authslider[data-mode='signup']_&]:[transform:none] [.ui-authslider[data-mode='signup']_&]:[padding:22px_calc(34px_+_var(--lui-authslider-slant))_22px_34px] [.ui-authslider[data-mode='signup']_&]:[clip-path:polygon(0_0,_100%_0,_calc(100%_-_var(--lui-authslider-slant))_100%,_0_100%)] [@container(max-width:_620px)]:relative [@container(max-width:_620px)]:[grid-row:1] [@container(max-width:_620px)]:w-auto [@container(max-width:_620px)]:[transform:none] [@container(max-width:_620px)]:p-[20px_22px_30px] [@container(max-width:_620px)]:[clip-path:polygon(0_0,_100%_0,_100%_calc(100%_-_18px),_0_100%)] [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:relative [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:[grid-row:1] [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:w-auto [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:[transform:none] [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:p-[20px_22px_30px] [@container(max-width:_620px)]:[.ui-authslider[data-mode='signup']_&]:[clip-path:polygon(0_0,_100%_0,_100%_calc(100%_-_18px),_0_100%)]">
          {badge && <span className="self-start py-[4px] px-[10px] rounded-full text-[10.5px] font-bold tracking-[.08em] uppercase border border-solid border-[color:color-mix(in_srgb,_var(--accent-fg)_35%,_transparent)] bg-[color:color-mix(in_srgb,_var(--accent-fg)_10%,_transparent)] [.ui-authslider[data-mode='signin']_&]:self-end [@container(max-width:_620px)]:self-start [@container(max-width:_620px)]:mb-[10px] [@container(max-width:_620px)]:[.ui-authslider[data-mode='signin']_&]:self-start [@container(max-width:_620px)]:[.ui-authslider[data-mode='signin']_&]:mb-[10px]">{badge}</span>}
          <div className="flex-1 grid items-center">
            {(["signin", "signup"] as const).map((welke) => {
              const actief = mode === welke;
              return (
                <div
                  key={welke}
                  className="[grid-area:1_/_1] flex flex-col items-start gap-[10px] max-w-[300px] [transition:opacity_var(--dur-slow)_var(--ease),_transform_var(--dur-slow)_var(--ease-out),_visibility_0s_var(--dur-slow)] [&:not([data-active])]:opacity-[0] [&:not([data-active])]:invisible [&:not([data-active])]:[transform:translateY(8px)] data-[active]:[transition-delay:.18s,_.18s,_0s]"
                  data-active={actief ? "" : undefined}
                  aria-hidden={actief ? undefined : true}
                  inert={actief ? undefined : true}
                >
                  <h3 className="text-[26px] font-[750] tracking-[-0.02em] leading-[1.1] text-accent-fg [@container(max-width:_620px)]:text-[21px]">{welke === "signin" ? t.signInPanelTitle : t.signUpPanelTitle}</h3>
                  <p className="text-sm leading-[1.5] text-[color:color-mix(in_srgb,_var(--accent-fg)_86%,_transparent)]">{welke === "signin" ? t.signInPanelText : t.signUpPanelText}</p>
                  <button
                    type="button"
                    className="inline-flex items-center gap-[8px] h-[38px] mt-[6px] py-0 px-[16px] border-0 rounded-md cursor-pointer bg-surface text-accent-active text-sm font-[650] [transition:transform_var(--dur)_var(--ease-pop),_background_var(--dur)_var(--ease)] hover:[transform:translateY(-1px)] hover:bg-surface-2 active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,_var(--accent-fg)_55%,_transparent)]"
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
          {panelFooter && <span className="text-[11.5px] text-[color:color-mix(in_srgb,_var(--accent-fg)_75%,_transparent)] [@container(max-width:_620px)]:mt-[14px]">{panelFooter}</span>}
        </div>
      </div>
    </div>
  );
});
