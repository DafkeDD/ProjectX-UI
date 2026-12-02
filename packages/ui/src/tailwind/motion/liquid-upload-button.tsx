"use client";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_LIQUID: Record<string, string> = {
  "btn": "inline-flex items-stretch h-[var(--lui-liquid-h)] p-0 border-0 rounded-sm overflow-hidden bg-[color:var(--lui-liquid-main)] text-[color:var(--lui-liquid-main-fg)] font-[650] cursor-pointer shadow-md [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] [.ui-liquid[data-tone='light']_&]:border [.ui-liquid[data-tone='light']_&]:border-solid [.ui-liquid[data-tone='light']_&]:border-border-strong [&:hover:not(:disabled)]:[transform:translateY(-1px)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default",
  "labelwrap": "relative grid items-center overflow-hidden min-w-[118px] py-0 px-[20px] text-sm",
  "label": "[grid-area:1_/_1] whitespace-nowrap",
  "tank": "relative grid place-items-center overflow-hidden w-[var(--lui-liquid-h)] bg-[color:var(--lui-liquid-tank)]",
  "icon": "relative z-[2] grid place-items-center text-[color:var(--lui-liquid-icon-lo)] [transition:color_var(--dur-fast)] [.ui-liquid[data-high]_&]:text-[color:var(--lui-liquid-icon-hi)] [.ui-liquid[data-state='error']_&]:text-red",
  "fill": "absolute inset-0 z-[1] bg-[color:var(--lui-liquid-fillc)] [transform:translateY(100%)] [transition:transform_.28s_linear]",
  "wave": "absolute left-[-50%] top-[-8px] w-[200%] h-[16px] [background:radial-gradient(circle_at_25%_100%,_transparent_7px,_var(--lui-liquid-fillc)_8px)_0_0_/_22px_16px_repeat-x] [animation:lui-liquid-wave_1.1s_linear_infinite] [.ui-liquid[data-state='idle']_&]:opacity-[0] [.ui-liquid[data-state='done']_&]:opacity-[0]",
  "drop": "absolute z-[1] top-0 left-[50%] w-[5px] h-[9px] ml-[-2.5px] rounded-[50%_50%_50%_50%_/_60%_60%_40%_40%] bg-[color:var(--lui-liquid-fillc)] [animation:lui-liquid-drop_.45s_ease-in_forwards]",
  "caption": "min-h-[1.2em] text-[11.5px] text-text-3 tabular-nums",
};

export interface LiquidUploadButtonTexts {
  idle: React.ReactNode;
  busy: React.ReactNode;
  done: React.ReactNode;
  error: React.ReactNode;
  starting: React.ReactNode;
}

export interface LiquidUploadButtonProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onProgress"> {
  /** Welke bestanden mogen. */
  accept?: string;
  /**
   * Het uploaden. Roep `voortgang` aan met 0 tot 1; geef `false` terug voor een fout.
   * Zonder deze functie speelt de knop een demo af.
   */
  onUpload?: (file: File, voortgang: (deel: number) => void) => boolean | void | Promise<boolean | void>;
  onUploaded?: (file: File) => void;
  /** "split": label links, bakje rechts. "icon": alleen het bakje. */
  layout?: "split" | "icon";
  tone?: "accent" | "dark" | "light";
  /** Onderschrift met de voortgang in megabytes. */
  showBytes?: boolean;
  /** Grootte van het nepbestand in de demo, in bytes. */
  demoSize?: number;
  demoDuration?: number;
  resetAfter?: number | false;
  texts?: Partial<LiquidUploadButtonTexts>;
  disabled?: boolean;
}

const STANDAARD: LiquidUploadButtonTexts = {
  idle: "Uploaden",
  busy: "Bezig",
  done: "Geüpload",
  error: "Mislukt",
  starting: "Starten…",
};

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

/**
 * LiquidUploadButton — uploadknop waarvan het bakje vol vloeistof loopt.
 * Eerst valt er een druppel in, dan stijgt het niveau met de voortgang mee,
 * en onder de knop staat hoeveel er al binnen is.
 */
export const LiquidUploadButton = React.forwardRef<HTMLDivElement, LiquidUploadButtonProps>(
  function LiquidUploadButton(
    {
      accept,
      onUpload,
      onUploaded,
      layout = "split",
      tone = "accent",
      showBytes = true,
      demoSize = 2.4 * 1024 * 1024,
      demoDuration = 2600,
      resetAfter = false,
      texts,
      disabled,
      className,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const woorden = { ...STANDAARD, ...texts };
    const invoer = React.useRef<HTMLInputElement>(null);
    const [stand, setStand] = React.useState<"idle" | "busy" | "done" | "error">("idle");
    const [deel, setDeel] = React.useState(0);
    const [grootte, setGrootte] = React.useState(demoSize);
    const timers = React.useRef<number[]>([]);
    React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

    const klaar = (goed: boolean, file?: File) => {
      setStand(goed ? "done" : "error");
      if (goed) setDeel(1);
      if (goed && file) onUploaded?.(file);
      if (resetAfter !== false) {
        timers.current.push(
          window.setTimeout(() => {
            setStand("idle");
            setDeel(0);
          }, resetAfter)
        );
      }
    };

    const start = async (file?: File) => {
      if (disabled || stand === "busy") return;
      setStand("busy");
      setDeel(0);

      if (!file || !onUpload) {
        /* Demo: eerst de druppel laten vallen, dan soepel vollopen. */
        setGrootte(file?.size ?? demoSize);
        const stappen = 30;
        for (let i = 1; i <= stappen; i += 1) {
          timers.current.push(
            window.setTimeout(() => {
              setDeel(i / stappen);
              if (i === stappen) klaar(true, file);
            }, 450 + (demoDuration / stappen) * i)
          );
        }
        return;
      }

      setGrootte(file.size);
      try {
        const uitkomst = await onUpload(file, (waarde) => setDeel(Math.min(Math.max(waarde, 0), 1)));
        klaar(uitkomst !== false, file);
      } catch {
        klaar(false);
      }
    };

    const onderschrift =
      stand === "busy"
        ? deel === 0
          ? woorden.starting
          : `${mb(grootte * deel)} / ${mb(grootte)}`
        : stand === "done"
          ? `${mb(grootte)} gelezen`
          : null;

    const labelTekst = woorden[stand];

    return (
      <div
        ref={ref}
        className={cn("ui-liquid [--lui-liquid-h:calc(44px_*_var(--density))] [--lui-liquid-main:var(--accent)] [--lui-liquid-main-fg:var(--accent-fg)] [--lui-liquid-tank:color-mix(in_oklab,_var(--accent)_70%,_#000_30%)] [--lui-liquid-fillc:var(--surface)] [--lui-liquid-icon-lo:#fff] [--lui-liquid-icon-hi:var(--accent)] inline-grid [justify-items:center] gap-[6px] data-[tone=dark]:[--lui-liquid-main:var(--text)] data-[tone=dark]:[--lui-liquid-main-fg:var(--surface)] data-[tone=dark]:[--lui-liquid-tank:color-mix(in_oklab,_var(--text)_82%,_var(--surface)_18%)] data-[tone=dark]:[--lui-liquid-fillc:var(--surface)] data-[tone=dark]:[--lui-liquid-icon-lo:var(--surface)] data-[tone=dark]:[--lui-liquid-icon-hi:var(--text)] data-[tone=light]:[--lui-liquid-main:var(--surface)] data-[tone=light]:[--lui-liquid-main-fg:var(--accent)] data-[tone=light]:[--lui-liquid-tank:var(--surface)] data-[tone=light]:[--lui-liquid-fillc:var(--accent)] data-[tone=light]:[--lui-liquid-icon-lo:var(--accent)] data-[tone=light]:[--lui-liquid-icon-hi:#fff]", `${KLASSEN_LIQUID[String(layout)] ?? ""}`, className)}
        data-tone={tone}
        data-state={stand}
        /* Staat de vloeistof boven het midden, dan wisselt het pijltje van kleur. */
        data-high={deel > 0.45 ? "" : undefined}
        {...rest}
      >
        <input
          ref={invoer}
          type="file"
          className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0"
          accept={accept}
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void start(file);
          }}
        />
        <button
          type="button"
          className="inline-flex items-stretch h-[var(--lui-liquid-h)] p-0 border-0 rounded-sm overflow-hidden bg-[color:var(--lui-liquid-main)] text-[color:var(--lui-liquid-main-fg)] font-[650] cursor-pointer shadow-md [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] [.ui-liquid[data-tone='light']_&]:border [.ui-liquid[data-tone='light']_&]:border-solid [.ui-liquid[data-tone='light']_&]:border-border-strong [&:hover:not(:disabled)]:[transform:translateY(-1px)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default"
          disabled={disabled || stand === "busy"}
          onClick={() => (onUpload ? invoer.current?.click() : void start())}
          aria-label={layout === "icon" && typeof labelTekst === "string" ? labelTekst : undefined}
        >
          {layout === "split" && (
            <span className="relative grid items-center overflow-hidden min-w-[118px] py-0 px-[20px] text-sm">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={stand}
                  className="[grid-area:1_/_1] whitespace-nowrap"
                  initial={rustig ? false : { y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={rustig ? undefined : { y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  {labelTekst}
                </motion.span>
              </AnimatePresence>
            </span>
          )}

          <span className="relative grid place-items-center overflow-hidden w-[var(--lui-liquid-h)] bg-[color:var(--lui-liquid-tank)]" aria-hidden="true">
            {/* de druppel die er eerst in valt */}
            {stand === "busy" && deel === 0 && !rustig && <span className="absolute z-[1] top-0 left-[50%] w-[5px] h-[9px] ml-[-2.5px] rounded-[50%_50%_50%_50%_/_60%_60%_40%_40%] bg-[color:var(--lui-liquid-fillc)] [animation:lui-liquid-drop_.45s_ease-in_forwards]" />}
            {/* het vloeistofniveau met een golvend oppervlak */}
            <span className="absolute inset-0 z-[1] bg-[color:var(--lui-liquid-fillc)] [transform:translateY(100%)] [transition:transform_.28s_linear]" style={{ transform: `translateY(${(1 - deel) * 100}%)` }}>
              <span className="absolute left-[-50%] top-[-8px] w-[200%] h-[16px] [background:radial-gradient(circle_at_25%_100%,_transparent_7px,_var(--lui-liquid-fillc)_8px)_0_0_/_22px_16px_repeat-x] [animation:lui-liquid-wave_1.1s_linear_infinite] [.ui-liquid[data-state='idle']_&]:opacity-[0] [.ui-liquid[data-state='done']_&]:opacity-[0]" />
            </span>
            <span className="relative z-[2] grid place-items-center text-[color:var(--lui-liquid-icon-lo)] [transition:color_var(--dur-fast)] [.ui-liquid[data-high]_&]:text-[color:var(--lui-liquid-icon-hi)] [.ui-liquid[data-state='error']_&]:text-red">
              <Icon name={stand === "done" ? "check" : stand === "error" ? "x" : "arrowUp"} size={17} strokeWidth={2.4} />
            </span>
          </span>
        </button>

        {showBytes && (
          <span className="min-h-[1.2em] text-[11.5px] text-text-3 tabular-nums" aria-live="polite">
            {onderschrift}
          </span>
        )}
      </div>
    );
  }
);
