"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_MOCKUP_PHONE: Record<string, string> = {
  "frame": "relative w-full overflow-hidden p-[calc(var(--lui-phone-w)_*_0.015)] border border-[color:calc(var(--lui-phone-w)_*_0.012)] border-solid border-[color:var(--lui-phone-ring)] rounded-[var(--lui-phone-radius)] bg-[color:var(--lui-phone-frame)] shadow-[0_26px_60px_-24px_rgba(8,_12,_20,_.55)]",
  "screen": "ui-mockup-phone-screen relative flex flex-col w-full h-full overflow-hidden rounded-[calc(var(--lui-phone-radius)_*_0.93)] bg-[color:var(--lui-phone-screen)] text-text before:content-[''] before:absolute before:inset-0 before:z-[0] before:[background-image:var(--lui-phone-wallpaper,_none)] before:[background-size:cover] before:[background-position:center] [&>*]:relative [&>*]:z-[1] data-[tone=dark]:text-[color:#ffffff] data-[tone=light]:text-[color:#10141c]",
  "status": "[.ui-mockup-phone-screen[data-tone='dark']_&]:text-[color:#ffffff] [.ui-mockup-phone-screen[data-tone='light']_&]:text-[color:#10141c] relative z-[2] flex-none flex items-center justify-between h-[calc(var(--lui-phone-w)_*_0.135)] p-[calc(var(--lui-phone-w)_*_0.012)_calc(var(--lui-phone-w)_*_0.075)_0_calc(var(--lui-phone-w)_*_0.085)] text-[length:calc(var(--lui-phone-w)_*_0.046)] font-[650] tracking-[.01em] text-text [.ui-mockup-phone-screen[data-top='none']_&]:empty:hidden",
  "icons": "[.ui-mockup-phone-screen[data-tone='dark']_&]:text-[color:#ffffff] [.ui-mockup-phone-screen[data-tone='light']_&]:text-[color:#10141c] inline-flex items-center gap-[calc(var(--lui-phone-w)_*_0.017)] text-text [&_svg]:w-auto [&_svg]:h-[calc(var(--lui-phone-w)_*_0.032)] [&_svg]:block",
  "home": "[.ui-mockup-phone-screen[data-tone='dark']_&]:bg-[color:rgba(255,_255,_255,_.55)] [.ui-mockup-phone-screen[data-tone='light']_&]:bg-[color:rgba(16,_20,_28,_.4)] absolute bottom-[calc(var(--lui-phone-w)_*_0.025)] left-[50%] [translate:-50%_0] z-[3] w-[calc(var(--lui-phone-w)_*_0.36)] h-[calc(var(--lui-phone-w)_*_0.014)] rounded-full bg-[color:color-mix(in_srgb,_var(--text)_38%,_transparent)]",
  "time": "tabular-nums",
  "top": "absolute left-[50%] [translate:-50%_0] z-[3] bg-[color:#000000]",
  "island": "top-[calc(var(--lui-phone-w)_*_0.026)] w-[calc(var(--lui-phone-w)_*_0.27)] h-[calc(var(--lui-phone-w)_*_0.076)] rounded-full",
  "notch": "top-[calc(var(--lui-phone-w)_*_-0.01)] w-[calc(var(--lui-phone-w)_*_0.42)] h-[calc(var(--lui-phone-w)_*_0.075)] rounded-[0_0_calc(var(--lui-phone-w)_*_0.055)_calc(var(--lui-phone-w)_*_0.055)]",
  "content": "flex-1 min-h-0 overflow-auto pb-[calc(var(--lui-phone-w)_*_0.07)]",
  "btn": "absolute z-[0] bg-[color:var(--lui-phone-ring)] rounded-[calc(var(--lui-phone-w)_*_0.006)]",
  "silent": "left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[16%] h-[3.5%]",
  "vol-up": "left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[24%] h-[7%]",
  "vol-down": "left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[33%] h-[7%]",
  "power": "right-[calc(var(--lui-phone-w)_*_-0.008)] top-[26%] h-[11%] w-[calc(var(--lui-phone-w)_*_0.009)]",
};

/* ============================ Browser ============================ */
export interface MockupBrowserProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Adres in de balk. */
  url?: string;
  /** Verbergt de drie knopjes linksboven. */
  hideDots?: boolean;
  /** Donkere chroom, ook in lichte modus. */
  dark?: boolean;
}

/** MockupBrowser — een schermafbeelding in een browservenster zetten. */
export const MockupBrowser = React.forwardRef<HTMLDivElement, MockupBrowserProps>(function MockupBrowser(
  { url, hideDots, dark, className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("[--lui-mockup-chrome:var(--surface-2)] [--lui-mockup-line:var(--border)] flex flex-col overflow-hidden border border-solid border-[color:var(--lui-mockup-line)] rounded-lg bg-surface shadow-md", "", dark && "ui-mockup-dark [--lui-mockup-chrome:#1b2231] [--lui-mockup-line:#2b3446] [color-scheme:dark]", className)} {...rest}>
      <div className="flex items-center gap-[12px] flex-none h-[38px] py-0 px-[12px] bg-[color:var(--lui-mockup-chrome)] border-b border-solid border-b-[color:var(--lui-mockup-line)]">
        {!hideDots && <Dots />}
        {url !== undefined && (
          <span className="flex-1 min-w-0 h-[24px] py-0 px-[12px] flex items-center bg-surface border border-solid border-[color:var(--lui-mockup-line)] rounded-full text-[12px] text-text-3 overflow-hidden text-ellipsis whitespace-nowrap [.ui-mockup-dark_&]:bg-[color:#131926]" title={url}>
            {url}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-0 overflow-auto bg-surface [.ui-mockup-dark_&]:bg-[color:#0f1520]">{children}</div>
    </div>
  );
});

/* ============================ Window ============================ */
export interface MockupWindowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  hideDots?: boolean;
  dark?: boolean;
}

/** MockupWindow — venster met titelbalk, voor een desktop-app of dialoog. */
export const MockupWindow = React.forwardRef<HTMLDivElement, MockupWindowProps>(function MockupWindow(
  { title, hideDots, dark, className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("[--lui-mockup-chrome:var(--surface-2)] [--lui-mockup-line:var(--border)] flex flex-col overflow-hidden border border-solid border-[color:var(--lui-mockup-line)] rounded-lg bg-surface shadow-md", "ui-mockup-window", dark && "ui-mockup-dark [--lui-mockup-chrome:#1b2231] [--lui-mockup-line:#2b3446] [color-scheme:dark]", className)} {...rest}>
      <div className="flex items-center gap-[12px] flex-none h-[38px] py-0 px-[12px] bg-[color:var(--lui-mockup-chrome)] border-b border-solid border-b-[color:var(--lui-mockup-line)]">
        {!hideDots && <Dots />}
        {title && <span className="flex-1 text-center text-[12.5px] font-semibold text-text-2 overflow-hidden text-ellipsis whitespace-nowrap [.ui-mockup-window_.ui-mockup-dots+&]:mr-[42px]">{title}</span>}
      </div>
      <div className="flex-1 min-h-0 overflow-auto bg-surface [.ui-mockup-dark_&]:bg-[color:#0f1520]">{children}</div>
    </div>
  );
});

/* ============================ Phone ============================ */
export interface MockupPhoneProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Breedte van het toestel in px; alles erin schaalt mee. */
  width?: number;
  /** Verhouding hoogte/breedte. Standaard 19.5:9, zoals een moderne telefoon. */
  ratio?: number;
  /** "island" is de pil, "notch" de bredere inkeping, "none" laat het weg. */
  top?: "island" | "notch" | "none";
  /** Statusbalk met tijd, signaal, wifi en batterij. Geef eigen inhoud mee of false. */
  statusBar?: boolean | React.ReactNode;
  /** Tijd links in de statusbalk. */
  time?: string;
  /** Streepje onderaan voor het vegen. */
  homeBar?: boolean;
  /** Kleur van de metalen rand, bijvoorbeeld "#ff8938". */
  frameColor?: string;
  /**
   * Achtergrond van het hele scherm — kleur of verloop. Zonder dit volgt het
   * scherm het thema van de site (var(--surface)).
   */
  screen?: string;
  /** Afbeelding als achtergrond, bijvoorbeeld een wallpaper of een screenshot. */
  wallpaper?: string;
  /**
   * Kleur van de statusbalk en het veegstreepje. "auto" leidt dat af uit de
   * schermachtergrond: bij een donkere achtergrond wordt alles wit.
   */
  screenTone?: "auto" | "light" | "dark";
  /** Zijknoppen (stil, volume, aan/uit) tonen. Standaard uit. */
  buttons?: boolean;
}

/** MockupPhone — een schermontwerp in een telefoonframe. */
export const MockupPhone = React.forwardRef<HTMLDivElement, MockupPhoneProps>(function MockupPhone(
  {
    width = 280,
    ratio = 19.5 / 9,
    top = "island",
    statusBar = true,
    time = "9:41",
    homeBar = true,
    frameColor,
    screen,
    wallpaper,
    screenTone = "auto",
    buttons = false,
    className,
    children,
    style,
    ...rest
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("[--lui-phone-w:280px] [--lui-phone-ring:#74798a] [--lui-phone-frame:#000000] [--lui-phone-screen:var(--surface)] [--lui-phone-radius:calc(var(--lui-phone-w)_*_0.195)] inline-block w-[var(--lui-phone-w)] max-w-full max-[480px]:max-w-full", className)}
      style={
        {
          "--lui-phone-w": `${width}px`,
          ...(frameColor ? { "--lui-phone-ring": frameColor } : {}),
          ...(screen ? { "--lui-phone-screen": screen } : {}),
          ...(wallpaper ? { "--lui-phone-wallpaper": `url("${wallpaper}")` } : {}),
          ...style,
        } as React.CSSProperties
      }
      {...rest}
    >
      <div className="relative w-full overflow-hidden p-[calc(var(--lui-phone-w)_*_0.015)] border border-[color:calc(var(--lui-phone-w)_*_0.012)] border-solid border-[color:var(--lui-phone-ring)] rounded-[var(--lui-phone-radius)] bg-[color:var(--lui-phone-frame)] shadow-[0_26px_60px_-24px_rgba(8,_12,_20,_.55)]" style={{ aspectRatio: `1 / ${ratio}` }}>
        {buttons && (
          <>
            <span className="absolute z-[0] bg-[color:var(--lui-phone-ring)] rounded-[calc(var(--lui-phone-w)_*_0.006)] left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[16%] h-[3.5%]" aria-hidden="true" />
            <span className="absolute z-[0] bg-[color:var(--lui-phone-ring)] rounded-[calc(var(--lui-phone-w)_*_0.006)] left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[24%] h-[7%]" aria-hidden="true" />
            <span className="absolute z-[0] bg-[color:var(--lui-phone-ring)] rounded-[calc(var(--lui-phone-w)_*_0.006)] left-[calc(var(--lui-phone-w)_*_-0.008)] w-[calc(var(--lui-phone-w)_*_0.009)] top-[33%] h-[7%]" aria-hidden="true" />
            <span className="absolute z-[0] bg-[color:var(--lui-phone-ring)] rounded-[calc(var(--lui-phone-w)_*_0.006)] right-[calc(var(--lui-phone-w)_*_-0.008)] top-[26%] h-[11%] w-[calc(var(--lui-phone-w)_*_0.009)]" aria-hidden="true" />
          </>
        )}

        <div className="ui-mockup-phone-screen relative flex flex-col w-full h-full overflow-hidden rounded-[calc(var(--lui-phone-radius)_*_0.93)] bg-[color:var(--lui-phone-screen)] text-text before:content-[''] before:absolute before:inset-0 before:z-[0] before:[background-image:var(--lui-phone-wallpaper,_none)] before:[background-size:cover] before:[background-position:center] [&>*]:relative [&>*]:z-[1] data-[tone=dark]:text-[color:#ffffff] data-[tone=light]:text-[color:#10141c]" data-top={top} data-tone={tone(screenTone, screen, wallpaper)}>
          {(statusBar !== false || top !== "none") && (
            <div className="[.ui-mockup-phone-screen[data-tone='dark']_&]:text-[color:#ffffff] [.ui-mockup-phone-screen[data-tone='light']_&]:text-[color:#10141c] relative z-[2] flex-none flex items-center justify-between h-[calc(var(--lui-phone-w)_*_0.135)] p-[calc(var(--lui-phone-w)_*_0.012)_calc(var(--lui-phone-w)_*_0.075)_0_calc(var(--lui-phone-w)_*_0.085)] text-[length:calc(var(--lui-phone-w)_*_0.046)] font-[650] tracking-[.01em] text-text [.ui-mockup-phone-screen[data-top='none']_&]:empty:hidden">
              {top !== "none" && <span className={cn("absolute left-[50%] [translate:-50%_0] z-[3] bg-[color:#000000]", `${KLASSEN_MOCKUP_PHONE[String(top)] ?? ""}`)} />}
              {statusBar === true ? (
                <>
                  <span className="tabular-nums">{time}</span>
                  <span className="[.ui-mockup-phone-screen[data-tone='dark']_&]:text-[color:#ffffff] [.ui-mockup-phone-screen[data-tone='light']_&]:text-[color:#10141c] inline-flex items-center gap-[calc(var(--lui-phone-w)_*_0.017)] text-text [&_svg]:w-auto [&_svg]:h-[calc(var(--lui-phone-w)_*_0.032)] [&_svg]:block" aria-hidden="true">
                    <Signaal />
                    <Wifi />
                    <Batterij />
                  </span>
                </>
              ) : (
                statusBar !== false && statusBar
              )}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-auto pb-[calc(var(--lui-phone-w)_*_0.07)]">{children}</div>

          {homeBar && <span className="[.ui-mockup-phone-screen[data-tone='dark']_&]:bg-[color:rgba(255,_255,_255,_.55)] [.ui-mockup-phone-screen[data-tone='light']_&]:bg-[color:rgba(16,_20,_28,_.4)] absolute bottom-[calc(var(--lui-phone-w)_*_0.025)] left-[50%] [translate:-50%_0] z-[3] w-[calc(var(--lui-phone-w)_*_0.36)] h-[calc(var(--lui-phone-w)_*_0.014)] rounded-full bg-[color:color-mix(in_srgb,_var(--text)_38%,_transparent)]" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
});

/**
 * Bepaalt of de statusbalk licht of donker moet zijn. Bij "auto" kijken we naar
 * de opgegeven achtergrond: een wallpaper of een donkere kleur krijgt witte
 * tekst. Lukt het niet die kleur te lezen (verloop, var(), color-mix), dan
 * laten we het aan het thema over.
 */
function tone(
  keuze: "auto" | "light" | "dark",
  screen?: string,
  wallpaper?: string
): "light" | "dark" | undefined {
  if (keuze !== "auto") return keuze;
  if (wallpaper) return "dark";
  if (!screen) return undefined;
  const helderheid = luminantie(screen);
  if (helderheid === null) return undefined;
  return helderheid < 0.45 ? "dark" : "light";
}

/** Relatieve helderheid van #rgb, #rrggbb of rgb()/rgba(); anders null. */
function luminantie(kleur: string): number | null {
  const tekst = kleur.trim();
  let r: number;
  let g: number;
  let b: number;

  const hex = tekst.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  const rgb = tekst.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);

  if (hex) {
    const cijfers = hex[1];
    const breed = cijfers.length === 3 ? cijfers.replace(/./g, (c) => c + c) : cijfers;
    r = parseInt(breed.slice(0, 2), 16);
    g = parseInt(breed.slice(2, 4), 16);
    b = parseInt(breed.slice(4, 6), 16);
  } else if (rgb) {
    r = Number(rgb[1]);
    g = Number(rgb[2]);
    b = Number(rgb[3]);
  } else {
    return null;
  }

  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/* De statusbalk-icoontjes zijn hier getekend; de icon set van de library
   bevat geen signaal-, wifi- of batterijsymbool. */
function Signaal() {
  return (
    <svg viewBox="0 0 18 12" width="17" height="11" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0.5" width="3" height="11.5" rx="1" opacity=".35" />
    </svg>
  );
}

function Wifi() {
  return (
    <svg viewBox="0 0 16 12" width="15" height="11" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M1 4.2a10 10 0 0 1 14 0" strokeLinecap="round" />
      <path d="M3.6 6.9a6.4 6.4 0 0 1 8.8 0" strokeLinecap="round" />
      <path d="M6.2 9.5a2.7 2.7 0 0 1 3.6 0" strokeLinecap="round" />
    </svg>
  );
}

function Batterij() {
  return (
    <svg viewBox="0 0 26 12" width="24" height="11" fill="none">
      <rect x="0.6" y="0.6" width="21" height="10.8" rx="3.2" stroke="currentColor" strokeOpacity=".45" />
      <rect x="2.4" y="2.4" width="13" height="7.2" rx="1.8" fill="currentColor" />
      <path d="M23.4 4.2v3.6a2.2 2.2 0 0 0 0-3.6z" fill="currentColor" fillOpacity=".45" />
    </svg>
  );
}

function Dots() {
  return (
    <span className="ui-mockup-dots inline-flex gap-[6px] flex-none [&>span]:w-[10px] [&>span]:h-[10px] [&>span]:rounded-full [&>span]:bg-border-strong [&>span:nth-child(1)]:bg-[color:#ec6a5e] [&>span:nth-child(2)]:bg-[color:#f4bf4f] [&>span:nth-child(3)]:bg-[color:#61c554]" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
