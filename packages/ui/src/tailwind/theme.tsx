"use client";
import * as React from "react";
import { cn } from "./tw";
import { sharedContext } from "../lib/shared-context";
import { Icon } from "../icons/icon";

export type Theme = "light" | "dark" | "system";

/** Dichtheid van bedieningselementen: hoogtes en binnenmarges schalen mee. */
export type Density = "compact" | "regular" | "comfy";

/** Kleurthema (palet). Zie styles/themes.css; eigen namen mogen ook. */
export type Palette = "dafkedd" | "neutraal" | "oceaan" | "roos" | "bos" | "terra" | (string & {});

/** De meegeleverde thema's, in volgorde voor een keuzelijst. */
export const PALETTES: Array<{ value: Palette; label: string }> = [
  { value: "dafkedd", label: "DafkeDD" },
  { value: "neutraal", label: "Neutraal" },
  { value: "oceaan", label: "Oceaan" },
  { value: "roos", label: "Roos" },
  { value: "bos", label: "Bos" },
  { value: "terra", label: "Terra" },
];

interface ThemeContextValue {
  theme: Theme;
  /** Het thema dat daadwerkelijk actief is (system opgelost). */
  resolved: "light" | "dark";
  setTheme: (theme: Theme) => void;
  toggle: () => void;
  /** Compact, normaal of ruim. */
  density: Density;
  setDensity: (density: Density) => void;
  /** Actief kleurthema (data-palette op <html>). */
  palette: Palette;
  setPalette: (palette: Palette) => void;
}

const ThemeContext = sharedContext<ThemeContextValue>("theme");

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  defaultDensity?: Density;
  /** Kleurthema bij de eerste keer laden. */
  defaultPalette?: Palette;
  /** Sleutel in localStorage; zet op null om niet te bewaren. */
  storageKey?: string | null;
}

/**
 * ThemeProvider — zet `data-theme` op <html> en onthoudt de keuze.
 * Alle kleuren komen uit de tokens, dus dit schakelt de hele UI om.
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  defaultDensity = "regular",
  defaultPalette = "dafkedd",
  storageKey = "lui-theme",
}: ThemeProviderProps) {
  const [palette, setPaletteState] = React.useState<Palette>(defaultPalette);
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  const [density, setDensityState] = React.useState<Density>(defaultDensity);
  const [resolved, setResolved] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const stored = window.localStorage.getItem(storageKey) as Theme | null;
      if (stored) setThemeState(stored);
      const storedDensity = window.localStorage.getItem(`${storageKey}-density`) as Density | null;
      if (storedDensity) setDensityState(storedDensity);
      const storedPalette = window.localStorage.getItem(`${storageKey}-palette`);
      if (storedPalette) setPaletteState(storedPalette);
    } catch {
      /* localStorage kan geblokkeerd zijn */
    }
  }, [storageKey]);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const next = theme === "system" ? (media.matches ? "dark" : "light") : theme;
      setResolved(next);
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.style.colorScheme = next;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = React.useCallback(
    (next: Theme) => {
      setThemeState(next);
      if (!storageKey) return;
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        /* negeren */
      }
    },
    [storageKey]
  );

  React.useEffect(() => {
    document.documentElement.setAttribute("data-density", density);
  }, [density]);

  const setDensity = React.useCallback(
    (next: Density) => {
      setDensityState(next);
      if (!storageKey) return;
      try {
        window.localStorage.setItem(`${storageKey}-density`, next);
      } catch {
        /* negeren */
      }
    },
    [storageKey]
  );

  React.useEffect(() => {
    document.documentElement.setAttribute("data-palette", palette);
  }, [palette]);

  const setPalette = React.useCallback(
    (next: Palette) => {
      setPaletteState(next);
      if (!storageKey) return;
      try {
        window.localStorage.setItem(`${storageKey}-palette`, next);
      } catch {
        /* negeren */
      }
    },
    [storageKey]
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolved,
      setTheme,
      toggle: () => setTheme(resolved === "dark" ? "light" : "dark"),
      density,
      setDensity,
      palette,
      setPalette,
    }),
    [theme, resolved, setTheme, density, setDensity, palette, setPalette]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** useTheme — huidig thema lezen en wijzigen. */
export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useTheme() vereist een <ThemeProvider> hoger in de boom.");
  return context;
}

export interface ThemeToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md";
}

/** ThemeToggle — knop die wisselt tussen licht en donker. */
export const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { size = "md", className, onClick, ...rest },
  ref
) {
  const { resolved, toggle } = useTheme();

  return (
    <button
      ref={ref}
      type="button"
      className={cn("grid place-items-center w-[40px] h-[40px] flex-none border border-solid border-transparent bg-transparent text-text-2 rounded-sm cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring", size === "sm" && "w-[32px] h-[32px] rounded-xs", className)}
      aria-label={resolved === "dark" ? "Naar lichte modus" : "Naar donkere modus"}
      {...rest}
      // Ná {...rest}: anders schakelt de knop niet meer zodra de gebruiker
      // zelf een onClick meegeeft.
      onClick={(event) => {
        onClick?.(event);
        toggle();
      }}
    >
      <Icon name={resolved === "dark" ? "sun" : "moon"} size={size === "sm" ? 15 : 17} />
    </button>
  );
});

/**
 * Script dat het opgeslagen thema toepast vóór de eerste paint,
 * zodat er geen witte flits is. Plaats in <head>.
 */
export function ThemeScript({
  storageKey = "lui-theme",
  defaultPalette = "dafkedd",
}: {
  storageKey?: string;
  defaultPalette?: Palette;
}) {
  const code = `(function(){try{var t=localStorage.getItem('${storageKey}')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.setAttribute('data-theme',d?'dark':'light');r.style.colorScheme=d?'dark':'light';var y=localStorage.getItem('${storageKey}-density');if(y)r.setAttribute('data-density',y);r.setAttribute('data-palette',localStorage.getItem('${storageKey}-palette')||'${defaultPalette}');}catch(e){}})();`;
  // Op de server een gewoon script: dat zet het thema vóór de eerste paint. Rendert React het
  // later in de browser opnieuw (bv. de root layout na een taalwissel of een 404), dan is
  // type="text/plain" nodig: zonder dat geeft React 19 de fout "Encountered a script tag".
  // Het werk is dan al gedaan, en suppressHydrationWarning dekt het verschil in type.
  return (
    <script
      suppressHydrationWarning
      type={typeof window === "undefined" ? undefined : "text/plain"}
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}

export interface DensityToggleProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md";
  /** Eigen labels, standaard Compact / Normaal / Ruim. */
  labels?: Partial<Record<Density, string>>;
}

/** DensityToggle — wisselt tussen compact, normaal en ruim. */
export const DensityToggle = React.forwardRef<HTMLDivElement, DensityToggleProps>(
  function DensityToggle({ size = "md", labels, className, ...rest }, ref) {
    const { density, setDensity } = useTheme();
    const options: Array<{ value: Density; label: string }> = [
      { value: "compact", label: labels?.compact ?? "Compact" },
      { value: "regular", label: labels?.regular ?? "Normaal" },
      { value: "comfy", label: labels?.comfy ?? "Ruim" },
    ];

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label="Dichtheid"
        className={cn("inline-flex bg-surface-3 rounded-sm p-[3px] gap-[2px]", size === "sm" && "ui-density-toggle-sm", className)}
        {...rest}
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={density === option.value}
            data-active={density === option.value ? "" : undefined}
            className="h-[30px] py-0 px-[13px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast),_color_var(--dur-fast),_box-shadow_var(--dur-fast)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-surface data-[active]:text-text data-[active]:shadow-xs [.ui-density-toggle-sm_&]:h-[26px] [.ui-density-toggle-sm_&]:py-0 [.ui-density-toggle-sm_&]:px-[10px] [.ui-density-toggle-sm_&]:text-[12px]"
            onClick={() => setDensity(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    );
  }
);

export interface PalettePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Welke thema's tonen; standaard alle meegeleverde. */
  palettes?: Array<{ value: Palette; label: string }>;
  size?: "sm" | "md";
}

/** PalettePicker — rij kleurbolletjes om het kleurthema te kiezen. */
export const PalettePicker = React.forwardRef<HTMLDivElement, PalettePickerProps>(function PalettePicker(
  { palettes = PALETTES, size = "md", className, ...rest },
  ref
) {
  const { palette, setPalette } = useTheme();
  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-label="Kleurthema"
      className={cn("inline-flex items-center gap-[6px]", size === "sm" && "ui-palette-picker-sm", className)}
      {...rest}
    >
      {palettes.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={palette === option.value}
          aria-label={option.label}
          title={option.label}
          data-active={palette === option.value ? "" : undefined}
          data-palette={option.value}
          className="w-[22px] h-[22px] p-0 rounded-full cursor-pointer border-[2px] border-solid border-surface bg-[linear-gradient(135deg,_var(--accent)_0_50%,_var(--surface-3)_50%_100%)] shadow-[0_0_0_1px_var(--border-strong)] [transition:box-shadow_var(--dur-fast),_transform_var(--dur-fast)_var(--ease-pop)] hover:[transform:scale(1.08)] focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--border-strong),_var(--ring)] data-[active]:shadow-[0_0_0_2px_var(--accent)] [.ui-palette-picker-sm_&]:w-[18px] [.ui-palette-picker-sm_&]:h-[18px]"
          onClick={() => setPalette(option.value)}
        />
      ))}
    </div>
  );
});
