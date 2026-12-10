"use client";
import * as React from "react";
import { cn } from "./tw";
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
        className={cn("ui-authmood [--lui-authmood-c:var(--lui-authmood-a)] grid grid-cols-[minmax(0,_1fr)_minmax(0,_1.15fr)] w-full max-w-[780px] min-h-[420px] overflow-hidden rounded-xl border border-solid border-border bg-surface shadow-lg data-[mode=signup]:[--lui-authmood-c:var(--lui-authmood-b)] max-[640px]:grid-cols-[1fr]", className)}
        data-mode={mode}
        style={{
          ...style,
          ["--lui-authmood-a" as string]: tones?.signin ?? "var(--green)",
          ["--lui-authmood-b" as string]: tones?.signup ?? "var(--amber)",
        }}
        {...rest}
      >
        {(media?.signin || media?.signup || title) && (
          <div className="relative overflow-hidden bg-surface-2 max-[640px]:h-[140px]" aria-hidden="true">
            <div className="absolute inset-0 grid [transition:opacity_.6s_var(--ease)] [&>*]:w-full [&>*]:h-full [&>*]:object-cover data-[art=signup]:opacity-[0] [.ui-authmood[data-mode='signup']_&]:data-[art=signup]:opacity-[1] [.ui-authmood[data-mode='signup']_&]:data-[art=signin]:opacity-[0] motion-reduce:[transition:none]" data-art="signin">
              {media?.signin}
            </div>
            <div className="absolute inset-0 grid [transition:opacity_.6s_var(--ease)] [&>*]:w-full [&>*]:h-full [&>*]:object-cover data-[art=signup]:opacity-[0] [.ui-authmood[data-mode='signup']_&]:data-[art=signup]:opacity-[1] [.ui-authmood[data-mode='signup']_&]:data-[art=signin]:opacity-[0] motion-reduce:[transition:none]" data-art="signup">
              {media?.signup ?? media?.signin}
            </div>
            {title && <span className="absolute top-[18px] left-0 right-0 text-center text-[12px] font-bold tracking-[.5em] uppercase text-text">{title}</span>}
          </div>
        )}
        <div ref={formulier} className="[--accent:var(--lui-authmood-c)] [--accent-hover:color-mix(in_oklab,_var(--lui-authmood-c)_86%,_var(--text))] [--accent-fg:color-mix(in_oklab,_var(--lui-authmood-c)_22%,_#000)] grid [align-content:center] py-[28px] px-[30px] bg-[color:color-mix(in_oklab,_var(--lui-authmood-c)_6%,_var(--surface))] [transition:opacity_.18s_var(--ease),_transform_.18s_var(--ease),_background_.6s_var(--ease)] data-[fading]:opacity-[0] data-[fading]:[transform:translateY(6px)] motion-reduce:[transition:none]" data-fading={mode !== getoond ? "" : undefined}>
          {getoond === "signin" ? signIn : signUp}
        </div>
      </div>
    </AuthMoodContext.Provider>
  );
});
