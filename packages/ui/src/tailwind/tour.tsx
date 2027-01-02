"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Portal } from "../lib/portal";
import { useControllableState, useEscapeKey, useIsoLayoutEffect } from "../lib/hooks";

export interface TourStep {
  /** CSS-selector van het element dat uitgelicht wordt; leeg voor een kaartje in het midden. */
  target?: string;
  title: React.ReactNode;
  content: React.ReactNode;
  /** Voorkeurskant; het kaartje wijkt zelf uit als er geen plaats is. */
  side?: "top" | "bottom" | "left" | "right";
  /** Ruimte rond het uitgelichte element. */
  padding?: number;
  /** Uitgevoerd zodra deze stap in beeld komt. */
  onEnter?: () => void;
}

export interface TourProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  steps: TourStep[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Aangeroepen wanneer de laatste stap wordt afgerond. */
  onFinish?: () => void;
  /** Aangeroepen bij overslaan of Escape. */
  onSkip?: () => void;
  nextLabel?: string;
  prevLabel?: string;
  finishLabel?: string;
  skipLabel?: string;
  /** Naam van het kruisje voor schermlezers. */
  closeLabel?: string;
  /** Bolletjes met de voortgang onderaan het kaartje. */
  showProgress?: boolean;
  /** Klikken op de achtergrond sluit de rondleiding. */
  closeOnBackdrop?: boolean;
}

interface Kader {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Afstand tot het element en tot de rand van het scherm. */
const RAND = 12;
const KAART_BREEDTE = 320;

/** Eerst de voorkeurskant, dan de overkant, dan de andere twee. */
const KANTEN = {
  bottom: ["bottom", "top", "right", "left"],
  top: ["top", "bottom", "right", "left"],
  right: ["right", "left", "bottom", "top"],
  left: ["left", "right", "bottom", "top"],
} as const;

/** Binnen het scherm houden; past het niet, dan telt het begin. */
const binnen = (waarde: number, maat: number, scherm: number) =>
  Math.max(Math.min(waarde, scherm - maat - RAND), RAND);

/**
 * Plaats van het kaartje: aan de eerste kant waar het past. Past het nergens (een element dat heel het scherm
 * vult), dan komt het over het element, onderaan het scherm.
 */
function plaats(
  kader: Kader,
  voorkeur: NonNullable<TourStep["side"]>,
  kaart: { width: number; height: number },
  venster: { width: number; height: number }
) {
  const onder = kader.top + kader.height + RAND;
  const boven = kader.top - RAND - kaart.height;
  const rechts = kader.left + kader.width + RAND;
  const links = kader.left - RAND - kaart.width;
  const past = {
    bottom: onder >= RAND && onder + kaart.height + RAND <= venster.height,
    top: boven >= RAND && boven + kaart.height + RAND <= venster.height,
    right: rechts >= RAND && rechts + kaart.width + RAND <= venster.width,
    left: links >= RAND && links + kaart.width + RAND <= venster.width,
  };
  const kant = KANTEN[voorkeur].find((k) => past[k]);
  const middenX = binnen(kader.left + kader.width / 2 - kaart.width / 2, kaart.width, venster.width);
  const middenY = binnen(kader.top + kader.height / 2 - kaart.height / 2, kaart.height, venster.height);

  if (kant === "right") return { top: middenY, left: rechts };
  if (kant === "left") return { top: middenY, left: links };
  if (kant === "top") return { top: boven, left: middenX };
  return { top: binnen(onder, kaart.height, venster.height), left: middenX };
}

/**
 * Tour — rondleiding die stap voor stap een element uitlicht met een kaartje
 * ernaast. Het gat in de overlay volgt het element, ook bij scrollen.
 */
export const Tour = React.forwardRef<HTMLDivElement, TourProps>(function Tour(
  {
    steps,
    open,
    onOpenChange,
    step,
    defaultStep = 0,
    onStepChange,
    onFinish,
    onSkip,
    nextLabel = "Volgende",
    prevLabel = "Vorige",
    finishLabel = "Klaar",
    skipLabel = "Overslaan",
    closeLabel = "Sluiten",
    showProgress = true,
    closeOnBackdrop,
    className,
    ...rest
  },
  ref
) {
  const [huidig, setHuidig] = useControllableState<number>({
    value: step,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });

  const [kader, setKader] = React.useState<Kader | null>(null);
  const [venster, setVenster] = React.useState({ width: 1024, height: 768 });
  const kaart = React.useRef<HTMLDivElement>(null);
  const [kaartHoogte, setKaartHoogte] = React.useState(180);

  const stap = steps[Math.min(Math.max(huidig, 0), Math.max(steps.length - 1, 0))];

  const stoppen = React.useCallback(() => {
    onOpenChange(false);
    onSkip?.();
  }, [onOpenChange, onSkip]);

  useEscapeKey(stoppen, open);

  /* Het gat opnieuw opmeten bij elke stap, en bij scrollen of formaatwijziging. */
  React.useEffect(() => {
    if (!open || !stap) return;

    const meet = () => {
      setVenster({ width: window.innerWidth, height: window.innerHeight });
      if (!stap.target) {
        setKader(null);
        return;
      }
      const el = document.querySelector(stap.target);
      if (!el) {
        setKader(null);
        return;
      }
      const rect = el.getBoundingClientRect();
      const marge = stap.padding ?? 6;
      setKader({
        top: rect.top - marge,
        left: rect.left - marge,
        width: rect.width + marge * 2,
        height: rect.height + marge * 2,
      });
    };

    const el = stap.target ? document.querySelector(stap.target) : null;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    /* Na het scrollen nog eens meten, anders staat het gat op de oude plek. */
    const timer = window.setTimeout(meet, 320);
    meet();

    window.addEventListener("scroll", meet, true);
    window.addEventListener("resize", meet);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", meet, true);
      window.removeEventListener("resize", meet);
    };
  }, [open, stap]);

  React.useEffect(() => {
    if (open) stap?.onEnter?.();
  }, [open, stap]);

  React.useEffect(() => {
    if (open) kaart.current?.focus({ preventScroll: true });
  }, [open, huidig]);

  /* De hoogte hangt af van de tekst: na elke render opnieuw meten (dezelfde waarde tekent niets opnieuw). */
  useIsoLayoutEffect(() => {
    if (kaart.current) setKaartHoogte(kaart.current.offsetHeight);
  });

  if (!open || !stap) return null;

  const laatste = huidig >= steps.length - 1;
  const volgende = () => {
    if (laatste) {
      onOpenChange(false);
      onFinish?.();
    } else {
      setHuidig(huidig + 1);
    }
  };

  const breedte = Math.min(KAART_BREEDTE, venster.width - 2 * RAND);
  const kaartStijl: React.CSSProperties = {
    width: breedte,
    /* Een lange tekst op een laag scherm: scrollen in het kaartje. */
    maxHeight: venster.height - 2 * RAND,
    ...(kader
      ? plaats(kader, stap.side ?? "bottom", { width: breedte, height: kaartHoogte }, venster)
      : { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }),
  };

  return (
    <Portal>
      <div ref={ref} className={cn("fixed inset-0 z-[var(--z-overlay)]", className)} {...rest}>
        <div
          className="absolute inset-0 bg-[color:rgba(2,_6,_23,_.62)] [animation:lui-tour-in_var(--dur)_var(--ease-out)] motion-reduce:[animation:none]"
          onClick={closeOnBackdrop ? stoppen : undefined}
          style={
            kader
              ? {
                  /* Eén overlay met een gat erin: goedkoper en scherper dan vier panelen. */
                  clipPath: `polygon(
                    0% 0%, 0% 100%, ${kader.left}px 100%, ${kader.left}px ${kader.top}px,
                    ${kader.left + kader.width}px ${kader.top}px,
                    ${kader.left + kader.width}px ${kader.top + kader.height}px,
                    ${kader.left}px ${kader.top + kader.height}px, ${kader.left}px 100%,
                    100% 100%, 100% 0%
                  )`,
                }
              : undefined
          }
        />

        {kader && (
          <div
            className="absolute pointer-events-none border-[2px] border-solid border-accent rounded-sm shadow-[0_0_0_4px_color-mix(in_oklab,_var(--accent)_28%,_transparent)] [transition:top_var(--dur)_var(--ease-out),_left_var(--dur)_var(--ease-out),_width_var(--dur)_var(--ease-out),_height_var(--dur)_var(--ease-out)] motion-reduce:[transition:none]"
            style={{ top: kader.top, left: kader.left, width: kader.width, height: kader.height }}
            aria-hidden="true"
          />
        )}

        <div
          ref={kaart}
          className="absolute z-[1] overflow-y-auto outline-none flex flex-col gap-[8px] p-[16px] border border-solid border-border rounded-md bg-surface shadow-lg [transition:top_var(--dur)_var(--ease-out),_left_var(--dur)_var(--ease-out)] motion-reduce:[transition:none]"
          style={kaartStijl}
          role="dialog"
          aria-modal="true"
          aria-label={typeof stap.title === "string" ? stap.title : "Rondleiding"}
          tabIndex={-1}
        >
          <button type="button" className="absolute top-[8px] end-[8px] grid place-items-center w-[26px] h-[26px] p-0 border-0 rounded-xs bg-transparent text-text-3 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" onClick={stoppen} aria-label={closeLabel}>
            <Icon name="x" size={15} />
          </button>

          <h3 className="m-0 pe-[26px] text-md font-[650] text-text">{stap.title}</h3>
          <div className="text-sm text-text-2 leading-[1.55]">{stap.content}</div>

          <div className="flex items-center justify-between gap-[12px] mt-[6px] pt-[10px] border-t border-solid border-t-border">
            {showProgress ? (
              <div className="flex gap-[5px]" aria-hidden="true">
                {steps.map((_, index) => (
                  <span key={index} className="w-[6px] h-[6px] rounded-full bg-border-strong data-[active]:bg-accent data-[active]:w-[16px] data-[active]:rounded-full" data-active={index === huidig ? "" : undefined} />
                ))}
              </div>
            ) : (
              <span className="text-xs text-text-3 tabular-nums">
                {huidig + 1} / {steps.length}
              </span>
            )}

            <div className="flex gap-[6px]">
              {!laatste && (
                <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" onClick={stoppen}>
                  {skipLabel}
                </button>
              )}
              {huidig > 0 && (
                <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" onClick={() => setHuidig(huidig - 1)}>
                  {prevLabel}
                </button>
              )}
              <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" data-primary="" onClick={volgende}>
                {laatste ? finishLabel : nextLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
});
