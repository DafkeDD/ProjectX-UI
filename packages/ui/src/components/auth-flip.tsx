"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";
type AuthSliderMode = "signin" | "signup";

export interface AuthFlipTexts {
  /** Naam van de keuzeknoppen voor schermlezers. */
  label: string;
  signIn: React.ReactNode;
  signUp: React.ReactNode;
}

export interface AuthFlipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  mode?: AuthSliderMode;
  defaultMode?: AuthSliderMode;
  onModeChange?: (mode: AuthSliderMode) => void;
  /** Voorkant: het aanmeldformulier. */
  signIn: React.ReactNode;
  /** Achterkant: het registratieformulier. */
  signUp: React.ReactNode;
  /** Kleur van elke kant; knoppen erin nemen die over. */
  tones?: { signin?: string; signup?: string };
  /** Toont de twee knoppen onder de kaart. */
  switcher?: boolean;
  texts?: Partial<AuthFlipTexts>;
}

const TEKST: AuthFlipTexts = { label: "Aanmelden of registreren", signIn: "Aanmelden", signUp: "Account maken" };

const AuthFlipContext = React.createContext<{ mode: AuthSliderMode; setMode: (mode: AuthSliderMode) => void } | null>(null);

/** Geeft de stand van de omliggende AuthFlip, bv. voor een link "Nog geen account?". */
export function useAuthFlip() {
  return React.useContext(AuthFlipContext);
}

/**
 * AuthFlip — kaart die omdraait tussen aanmelden (voorkant) en registreren (achterkant),
 * elk in een eigen kleur. Alleen de zichtbare kant is bereikbaar.
 */
export const AuthFlip = React.forwardRef<HTMLDivElement, AuthFlipProps>(function AuthFlip(
  { mode: modeProp, defaultMode = "signin", onModeChange, signIn, signUp, tones, switcher = true, texts, className, style, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [mode, setModeRaw] = useControllableState<AuthSliderMode>({ value: modeProp, defaultValue: defaultMode, onChange: onModeChange });
  const voor = React.useRef<HTMLElement>(null);
  const achter = React.useRef<HTMLElement>(null);
  const focusNaWissel = React.useRef(false);

  React.useEffect(() => {
    const [zichtbaar, verborgen] = mode === "signin" ? [voor.current, achter.current] : [achter.current, voor.current];
    zichtbaar?.removeAttribute("inert");
    verborgen?.setAttribute("inert", "");
    if (focusNaWissel.current) {
      focusNaWissel.current = false;
      zichtbaar?.querySelector<HTMLElement>("input, button, a, select, textarea")?.focus({ preventScroll: true });
    }
  }, [mode]);

  const api = React.useMemo(
    () => ({
      mode,
      setMode: (m: AuthSliderMode) => {
        focusNaWissel.current = true;
        setModeRaw(m);
      },
    }),
    [mode, setModeRaw]
  );

  return (
    <AuthFlipContext.Provider value={api}>
      <div
        ref={ref}
        className={cn("lui-authflip", className)}
        data-mode={mode}
        style={{
          ...style,
          ["--lui-authflip-a" as string]: tones?.signin ?? "var(--accent)",
          ["--lui-authflip-b" as string]: tones?.signup ?? "var(--amber)",
        }}
        {...rest}
      >
        <div className="lui-authflip-card">
          <section ref={voor} className="lui-authflip-face" data-face="signin" aria-hidden={mode !== "signin" || undefined}>
            {signIn}
          </section>
          <section ref={achter} className="lui-authflip-face" data-face="signup" aria-hidden={mode !== "signup" || undefined}>
            {signUp}
          </section>
        </div>
        {switcher && (
          <div className="lui-authflip-switch" role="group" aria-label={t.label}>
            <button type="button" className="lui-authflip-tab" aria-pressed={mode === "signin"} onClick={() => setModeRaw("signin")}>
              {t.signIn}
            </button>
            <button type="button" className="lui-authflip-tab" aria-pressed={mode === "signup"} onClick={() => setModeRaw("signup")}>
              {t.signUp}
            </button>
          </div>
        )}
      </div>
    </AuthFlipContext.Provider>
  );
});
