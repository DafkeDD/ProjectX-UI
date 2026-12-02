"use client";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_DLBTN: Record<string, string> = {
  "sm": "ui-dlbtn-sm h-[calc(32px_*_var(--density))] py-0 px-[12px] text-sm",
  "md": "h-[calc(38px_*_var(--density))] py-0 px-[16px] text-sm",
  "lg": "ui-dlbtn-lg h-[calc(44px_*_var(--density))] py-0 px-[20px] text-base",
  "fill": "absolute inset-0 [transform-origin:left_center] bg-[color:rgba(255,_255,_255,_.26)]",
  "label": "relative inline-flex items-center gap-[8px]",
  "percent": "tabular-nums opacity-[.85]",
  "ringwrap": "ui-dlbtn-ringwrap inline-grid [justify-items:center] gap-[6px]",
  "ring": "relative grid place-items-center w-[56px] h-[56px] p-0 border-0 rounded-full bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:bg-violet [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap[data-tone='green']_&]:bg-green [.ui-dlbtn-ringwrap[data-tone='green']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:w-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:h-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:w-[68px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:h-[68px] [&:hover:not(:disabled)]:[transform:scale(1.04)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed data-[state=done]:bg-green data-[state=done]:text-[color:#fff] data-[state=error]:bg-red data-[state=error]:text-[color:#fff] motion-reduce:[&:hover:not(:disabled)]:[transform:none]",
  "ringsvg": "absolute inset-[-5px] w-[calc(100%_+_10px)] h-[calc(100%_+_10px)] [transform:rotate(-90deg)]",
  "ringtrack": "[fill:none] stroke-surface-3 [stroke-width:4]",
  "ringfill": "[fill:none] [stroke:currentColor] [stroke-width:4] [stroke-linecap:round] text-accent [transition:stroke-dashoffset_var(--dur)_linear] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-violet",
  "ringicon": "grid place-items-center",
  "ringpercent": "text-[12px] font-[650] text-text-2 tabular-nums",
};

const KLASSEN_DLBTN_2: Record<string, string> = {
  "sm": "ui-dlbtn-sm h-[calc(32px_*_var(--density))] py-0 px-[12px] text-sm",
  "md": "h-[calc(38px_*_var(--density))] py-0 px-[16px] text-sm",
  "lg": "ui-dlbtn-lg h-[calc(44px_*_var(--density))] py-0 px-[20px] text-base",
  "fill": "absolute inset-0 [transform-origin:left_center] bg-[color:rgba(255,_255,_255,_.26)]",
  "label": "relative inline-flex items-center gap-[8px]",
  "percent": "tabular-nums opacity-[.85]",
  "ringwrap": "ui-dlbtn-ringwrap inline-grid [justify-items:center] gap-[6px]",
  "ring": "relative grid place-items-center w-[56px] h-[56px] p-0 border-0 rounded-full bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:bg-violet [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap[data-tone='green']_&]:bg-green [.ui-dlbtn-ringwrap[data-tone='green']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:w-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:h-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:w-[68px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:h-[68px] [&:hover:not(:disabled)]:[transform:scale(1.04)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed data-[state=done]:bg-green data-[state=done]:text-[color:#fff] data-[state=error]:bg-red data-[state=error]:text-[color:#fff] motion-reduce:[&:hover:not(:disabled)]:[transform:none]",
  "ringsvg": "absolute inset-[-5px] w-[calc(100%_+_10px)] h-[calc(100%_+_10px)] [transform:rotate(-90deg)]",
  "ringtrack": "[fill:none] stroke-surface-3 [stroke-width:4]",
  "ringfill": "[fill:none] [stroke:currentColor] [stroke-width:4] [stroke-linecap:round] text-accent [transition:stroke-dashoffset_var(--dur)_linear] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-violet",
  "ringicon": "grid place-items-center",
  "ringpercent": "text-[12px] font-[650] text-text-2 tabular-nums",
};

type ZonderBotsingen = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface DownloadButtonTexts {
  idle: React.ReactNode;
  busy: React.ReactNode;
  done: React.ReactNode;
  error: React.ReactNode;
}

export interface DownloadButtonProps extends ZonderBotsingen {
  /**
   * Het downloaden zelf. Roep `voortgang` met 0 tot 1 om de balk te vullen.
   * Geef `false` terug voor een fout.
   */
  onDownload?: (voortgang: (deel: number) => void) => boolean | void | Promise<boolean | void>;
  /** Voortgang van buitenaf sturen, 0 tot 1. */
  progress?: number;
  /** Balk in de knop, of een ring die de knop wordt. */
  variant?: "bar" | "ring";
  /** Percentage in de knop tonen. */
  showPercent?: boolean;
  /** Duur van de nepdownload wanneer er geen onDownload is, in ms. */
  demoDuration?: number;
  /** Terug naar het begin na zoveel ms; false blijft op "klaar" staan. */
  resetAfter?: number | false;
  texts?: Partial<DownloadButtonTexts>;
  size?: "sm" | "md" | "lg";
  tone?: "accent" | "violet" | "green";
  disabled?: boolean;
}

const STANDAARD: DownloadButtonTexts = {
  idle: "Download",
  busy: "Bezig…",
  done: "Gedownload",
  error: "Mislukt",
};

/**
 * DownloadButton — knop die tijdens het downloaden zelf de voortgang toont.
 * Met `variant="ring"` krimpt hij tot een ring die volloopt; met `"bar"` vult
 * de balk de knop van links naar rechts.
 */
export const DownloadButton = React.forwardRef<HTMLButtonElement, DownloadButtonProps>(
  function DownloadButton(
    {
      onDownload,
      progress,
      variant = "bar",
      showPercent = true,
      demoDuration = 2200,
      resetAfter = 2600,
      texts,
      size = "md",
      tone = "accent",
      disabled,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const woorden = { ...STANDAARD, ...texts };

    const [stand, setStand] = React.useState<"idle" | "busy" | "done" | "error">("idle");
    const [intern, setIntern] = React.useState(0);
    const deel = progress ?? intern;

    const timers = React.useRef<number[]>([]);
    React.useEffect(
      () => () => timers.current.forEach((t) => window.clearTimeout(t)),
      []
    );

    /* Een externe progress van 1 rondt de knop vanzelf af. */
    React.useEffect(() => {
      if (progress === undefined || stand !== "busy") return;
      if (progress >= 1) {
        setStand("done");
        if (resetAfter !== false) {
          timers.current.push(window.setTimeout(() => setStand("idle"), resetAfter));
        }
      }
    }, [progress, stand, resetAfter]);

    const start = async () => {
      if (disabled || stand === "busy") return;
      setStand("busy");
      setIntern(0);

      if (!onDownload) {
        /* Nepdownload voor demo's: even soepel oplopen tot 100%. */
        const stapjes = 24;
        for (let i = 1; i <= stapjes; i += 1) {
          timers.current.push(
            window.setTimeout(() => {
              setIntern(i / stapjes);
              if (i === stapjes) {
                setStand("done");
                if (resetAfter !== false) {
                  timers.current.push(window.setTimeout(() => setStand("idle"), resetAfter));
                }
              }
            }, (demoDuration / stapjes) * i)
          );
        }
        return;
      }

      try {
        const uitkomst = await onDownload((waarde) => setIntern(Math.min(Math.max(waarde, 0), 1)));
        if (uitkomst === false) {
          setStand("error");
        } else {
          setIntern(1);
          setStand("done");
        }
      } catch {
        setStand("error");
      }
      if (resetAfter !== false) {
        timers.current.push(window.setTimeout(() => setStand("idle"), resetAfter));
      }
    };

    const percent = Math.round(deel * 100);
    const label =
      stand === "busy" ? woorden.busy : stand === "done" ? woorden.done : stand === "error" ? woorden.error : children ?? woorden.idle;

    if (variant === "ring") {
      const straal = 22;
      const omtrek = 2 * Math.PI * straal;
      return (
        <div className={cn("ui-dlbtn-ringwrap inline-grid [justify-items:center] gap-[6px]", `${KLASSEN_DLBTN[String(size)] ?? ""}`, className)} data-tone={tone}>
          <button
            ref={ref}
            type="button"
            className="relative grid place-items-center w-[56px] h-[56px] p-0 border-0 rounded-full bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:bg-violet [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap[data-tone='green']_&]:bg-green [.ui-dlbtn-ringwrap[data-tone='green']_&]:text-[color:#fff] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:w-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-sm_&]:h-[44px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:w-[68px] [.ui-dlbtn-ringwrap.ui-dlbtn-lg_&]:h-[68px] [&:hover:not(:disabled)]:[transform:scale(1.04)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed data-[state=done]:bg-green data-[state=done]:text-[color:#fff] data-[state=error]:bg-red data-[state=error]:text-[color:#fff] motion-reduce:[&:hover:not(:disabled)]:[transform:none]"
            data-state={stand}
            onClick={start}
            disabled={disabled}
            aria-label={typeof label === "string" ? label : "Downloaden"}
            {...rest}
          >
            <svg className="absolute inset-[-5px] w-[calc(100%_+_10px)] h-[calc(100%_+_10px)] [transform:rotate(-90deg)]" viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r={straal} className="[fill:none] stroke-surface-3 [stroke-width:4]" />
              <circle
                cx="28"
                cy="28"
                r={straal}
                className="[fill:none] [stroke:currentColor] [stroke-width:4] [stroke-linecap:round] text-accent [transition:stroke-dashoffset_var(--dur)_linear] [.ui-dlbtn-ringwrap[data-tone='violet']_&]:text-violet"
                strokeDasharray={omtrek}
                strokeDashoffset={omtrek * (1 - (stand === "idle" ? 0 : deel))}
              />
            </svg>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={stand}
                className="grid place-items-center"
                initial={rustig ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={rustig ? undefined : { scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Icon
                  name={stand === "done" ? "check" : stand === "error" ? "x" : "download"}
                  size={18}
                />
              </motion.span>
            </AnimatePresence>
          </button>
          {showPercent && stand !== "idle" && (
            <span className="text-[12px] font-[650] text-text-2 tabular-nums">{stand === "done" ? "100%" : `${percent}%`}</span>
          )}
        </div>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        className={cn("relative inline-flex items-center justify-center overflow-hidden border border-solid border-transparent rounded-sm bg-accent text-accent-fg font-semibold cursor-pointer [transition:background_var(--dur)_var(--ease)] data-[tone=violet]:bg-violet data-[tone=violet]:text-[color:#fff] data-[tone=green]:bg-green data-[tone=green]:text-[color:#fff] disabled:opacity-[.5] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:shadow-ring data-[state=done]:bg-green data-[state=done]:text-[color:#fff] data-[state=error]:bg-red data-[state=error]:text-[color:#fff]", `${KLASSEN_DLBTN_2[String(size)] ?? ""}`, className)}
        data-state={stand}
        data-tone={tone}
        onClick={start}
        disabled={disabled}
        {...rest}
      >
        <motion.span
          className="absolute inset-0 [transform-origin:left_center] bg-[color:rgba(255,_255,_255,_.26)]"
          initial={false}
          animate={{ scaleX: stand === "busy" ? deel : stand === "idle" ? 0 : 1 }}
          transition={{ duration: rustig ? 0 : 0.25, ease: "linear" }}
        />
        <span className="relative inline-flex items-center gap-[8px]">
          <Icon
            name={stand === "done" ? "check" : stand === "error" ? "alertCircle" : "download"}
            size={15}
          />
          {label}
          {showPercent && stand === "busy" && <span className="tabular-nums opacity-[.85]">{percent}%</span>}
        </span>
      </button>
    );
  }
);
