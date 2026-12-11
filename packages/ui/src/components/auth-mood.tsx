"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";
type AuthSliderMode = "signin" | "signup";

export interface AuthMoodProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  mode?: AuthSliderMode;
  defaultMode?: AuthSliderMode;
  onModeChange?: (mode: AuthSliderMode) => void;
  signIn: React.ReactNode;
  signUp: React.ReactNode;
  /** Beeld links voor elke stand; ze vloeien in elkaar over. */
  media?: { signin?: React.ReactNode; signup?: React.ReactNode };
  /** Tekst bovenaan het beeld, bv. "Welkom". */
  title?: React.ReactNode;
  /** Kleur van elke stand; knoppen in het formulier nemen die over. */
  tones?: { signin?: string; signup?: string };
}

const AuthMoodContext = React.createContext<{ mode: AuthSliderMode; setMode: (mode: AuthSliderMode) => void } | null>(null);

/** Geeft de stand van de omliggende AuthMood, bv. voor een link "Nog geen account?". */
export function useAuthMood() {
  return React.useContext(AuthMoodContext);
}

const WISSEL = 180;

/**
 * AuthMood — aanmeldkaart met twee sferen: bij het wisselen naar registreren
 * verandert het beeld en de kleur mee, en het formulier vervaagt even naar het andere.
 */
export const AuthMood = React.forwardRef<HTMLDivElement, AuthMoodProps>(function AuthMood(
  { mode: modeProp, defaultMode = "signin", onModeChange, signIn, signUp, media, title, tones, className, style, ...rest },
  ref
) {
  const [mode, setMode] = useControllableState<AuthSliderMode>({ value: modeProp, defaultValue: defaultMode, onChange: onModeChange });
  const [getoond, setGetoond] = React.useState(mode);
  const formulier = React.useRef<HTMLDivElement>(null);
  const focusNaWissel = React.useRef(false);

  React.useEffect(() => {
    if (mode === getoond) return;
    const rustig = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setGetoond(mode), rustig ? 0 : WISSEL);
    return () => window.clearTimeout(timer);
  }, [mode, getoond]);

  React.useEffect(() => {
    if (!focusNaWissel.current) return;
    focusNaWissel.current = false;
    formulier.current?.querySelector<HTMLElement>("input, button, a, select, textarea")?.focus({ preventScroll: true });
  }, [getoond]);

  const api = React.useMemo(
    () => ({
      mode,
      setMode: (m: AuthSliderMode) => {
        focusNaWissel.current = true;
        setMode(m);
      },
    }),
    [mode, setMode]
  );

  return (
    <AuthMoodContext.Provider value={api}>
      <div
        ref={ref}
        className={cn("lui-authmood", className)}
        data-mode={mode}
        style={{
          ...style,
          ["--lui-authmood-a" as string]: tones?.signin ?? "var(--green)",
          ["--lui-authmood-b" as string]: tones?.signup ?? "var(--amber)",
        }}
        {...rest}
      >
        {(media?.signin || media?.signup || title) && (
          <div className="lui-authmood-media" aria-hidden="true">
            <div className="lui-authmood-art" data-art="signin">
              {media?.signin}
            </div>
            <div className="lui-authmood-art" data-art="signup">
              {media?.signup ?? media?.signin}
            </div>
            {title && <span className="lui-authmood-title">{title}</span>}
          </div>
        )}
        <div ref={formulier} className="lui-authmood-form" data-fading={mode !== getoond ? "" : undefined}>
          {getoond === "signin" ? signIn : signUp}
        </div>
      </div>
    </AuthMoodContext.Provider>
  );
});
