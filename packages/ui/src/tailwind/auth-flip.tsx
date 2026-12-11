"use client";
import * as React from "react";
import { cn } from "./tw";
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
        className={cn("ui-authflip grid [justify-items:center] gap-[16px] w-full max-w-[380px] [perspective:1400px]", className)}
        data-mode={mode}
        style={{
          ...style,
          ["--lui-authflip-a" as string]: tones?.signin ?? "var(--accent)",
          ["--lui-authflip-b" as string]: tones?.signup ?? "var(--amber)",
        }}
        {...rest}
      >
        <div className="grid w-full [transform-style:preserve-3d] [transition:transform_.75s_var(--ease-out)] [.ui-authflip[data-mode='signup']_&]:[transform:rotateY(180deg)] motion-reduce:[transition:none]">
          <section ref={voor} className="[grid-area:1_/_1] grid [align-content:start] p-[24px] rounded-xl [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [--lui-authflip-c:var(--lui-authflip-a)] [--accent:var(--lui-authflip-c)] [--accent-hover:color-mix(in_oklab,_var(--lui-authflip-c)_86%,_var(--text))] bg-[color:color-mix(in_oklab,_var(--lui-authflip-c)_7%,_var(--surface))] border border-solid border-[color:color-mix(in_oklab,_var(--lui-authflip-c)_28%,_var(--border))] shadow-lg data-[face=signup]:[--lui-authflip-c:var(--lui-authflip-b)] data-[face=signup]:[transform:rotateY(180deg)] data-[face=signup]:[--accent-fg:color-mix(in_oklab,_var(--lui-authflip-c)_22%,_#000)]" data-face="signin" aria-hidden={mode !== "signin" || undefined}>
            {signIn}
          </section>
          <section ref={achter} className="[grid-area:1_/_1] grid [align-content:start] p-[24px] rounded-xl [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [--lui-authflip-c:var(--lui-authflip-a)] [--accent:var(--lui-authflip-c)] [--accent-hover:color-mix(in_oklab,_var(--lui-authflip-c)_86%,_var(--text))] bg-[color:color-mix(in_oklab,_var(--lui-authflip-c)_7%,_var(--surface))] border border-solid border-[color:color-mix(in_oklab,_var(--lui-authflip-c)_28%,_var(--border))] shadow-lg data-[face=signup]:[--lui-authflip-c:var(--lui-authflip-b)] data-[face=signup]:[transform:rotateY(180deg)] data-[face=signup]:[--accent-fg:color-mix(in_oklab,_var(--lui-authflip-c)_22%,_#000)]" data-face="signup" aria-hidden={mode !== "signup" || undefined}>
            {signUp}
          </section>
        </div>
        {switcher && (
          <div className="inline-flex gap-[4px] p-[4px] rounded-full border border-solid border-border bg-surface" role="group" aria-label={t.label}>
            <button type="button" className="h-[30px] py-0 px-[14px] border-0 rounded-full bg-transparent text-text-2 text-[12.5px] font-semibold cursor-pointer [transition:background_var(--dur),_color_var(--dur)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring aria-pressed:bg-[color:var(--lui-authflip-a)] aria-pressed:text-accent-fg [.ui-authflip[data-mode='signup']_&]:aria-pressed:bg-[color:var(--lui-authflip-b)] [.ui-authflip[data-mode='signup']_&]:aria-pressed:text-[color:color-mix(in_oklab,_var(--lui-authflip-b)_22%,_#000)]" aria-pressed={mode === "signin"} onClick={() => setModeRaw("signin")}>
              {t.signIn}
            </button>
            <button type="button" className="h-[30px] py-0 px-[14px] border-0 rounded-full bg-transparent text-text-2 text-[12.5px] font-semibold cursor-pointer [transition:background_var(--dur),_color_var(--dur)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring aria-pressed:bg-[color:var(--lui-authflip-a)] aria-pressed:text-accent-fg [.ui-authflip[data-mode='signup']_&]:aria-pressed:bg-[color:var(--lui-authflip-b)] [.ui-authflip[data-mode='signup']_&]:aria-pressed:text-[color:color-mix(in_oklab,_var(--lui-authflip-b)_22%,_#000)]" aria-pressed={mode === "signup"} onClick={() => setModeRaw("signup")}>
              {t.signUp}
            </button>
          </div>
        )}
      </div>
    </AuthFlipContext.Provider>
  );
});
