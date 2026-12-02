"use client";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";
import { useAction } from "../../motion/use-action";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_PUBLISH: Record<string, string> = {
  "dark": "bg-text text-surface shadow-md",
  "light": "bg-surface text-text border-border-strong shadow-sm",
  "sm": "h-[calc(34px_*_var(--density))] text-[13px]",
  "lg": "h-[calc(46px_*_var(--density))] text-base",
  "icon": "relative grid place-items-center w-[22px] h-[22px]",
  "cloud": "relative grid place-items-center w-[22px] h-[22px] [&>svg]:[transition:opacity_.25s_var(--ease),_transform_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:[&>svg]:opacity-[0] [.ui-publish[data-state='busy']_&]:[&>svg]:[transform:scale(.6)]",
  "arrow": "absolute left-[50%] top-[55%] grid z-[1] [transform:translate(-50%,_-50%)] [transition:top_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:top-[50%] [.ui-publish[data-state='busy']_&]:[animation:lui-publish-bob_.9s_var(--ease)_infinite_alternate]",
  "sky": "absolute [inset:-6px_-4px] overflow-hidden pointer-events-none [&_svg]:absolute [&_svg]:left-[50%] [&_svg]:top-[50%] [&_svg]:opacity-[0] [&_svg]:text-current [&_svg]:[translate:-50%_-50%] [.ui-publish[data-state='busy']_&]:[&_svg]:[animation:lui-publish-sky_1.1s_linear_infinite] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:[animation-delay:-.55s] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:left-[36%]",
  "badge": "grid place-items-center w-[18px] h-[18px] rounded-full bg-[color:color-mix(in_oklab,_currentColor_28%,_transparent)] [.ui-publish[data-state='error']_&]:bg-red [.ui-publish[data-state='error']_&]:text-[color:#fff]",
  "roll": "relative grid overflow-hidden h-[1.3em] leading-[1.3em] [transition:width_.38s_var(--ease-pop)]",
  "label": "[grid-area:1_/_1] whitespace-nowrap",
  "measure": "ui-publish-measure absolute invisible whitespace-nowrap pointer-events-none",
};

const KLASSEN_PUBLISH_2: Record<string, string> = {
  "dark": "bg-text text-surface shadow-md",
  "light": "bg-surface text-text border-border-strong shadow-sm",
  "sm": "h-[calc(34px_*_var(--density))] text-[13px]",
  "lg": "h-[calc(46px_*_var(--density))] text-base",
  "icon": "relative grid place-items-center w-[22px] h-[22px]",
  "cloud": "relative grid place-items-center w-[22px] h-[22px] [&>svg]:[transition:opacity_.25s_var(--ease),_transform_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:[&>svg]:opacity-[0] [.ui-publish[data-state='busy']_&]:[&>svg]:[transform:scale(.6)]",
  "arrow": "absolute left-[50%] top-[55%] grid z-[1] [transform:translate(-50%,_-50%)] [transition:top_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:top-[50%] [.ui-publish[data-state='busy']_&]:[animation:lui-publish-bob_.9s_var(--ease)_infinite_alternate]",
  "sky": "absolute [inset:-6px_-4px] overflow-hidden pointer-events-none [&_svg]:absolute [&_svg]:left-[50%] [&_svg]:top-[50%] [&_svg]:opacity-[0] [&_svg]:text-current [&_svg]:[translate:-50%_-50%] [.ui-publish[data-state='busy']_&]:[&_svg]:[animation:lui-publish-sky_1.1s_linear_infinite] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:[animation-delay:-.55s] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:left-[36%]",
  "badge": "grid place-items-center w-[18px] h-[18px] rounded-full bg-[color:color-mix(in_oklab,_currentColor_28%,_transparent)] [.ui-publish[data-state='error']_&]:bg-red [.ui-publish[data-state='error']_&]:text-[color:#fff]",
  "roll": "relative grid overflow-hidden h-[1.3em] leading-[1.3em] [transition:width_.38s_var(--ease-pop)]",
  "label": "[grid-area:1_/_1] whitespace-nowrap",
  "measure": "ui-publish-measure absolute invisible whitespace-nowrap pointer-events-none",
};

type ZonderBotsingen = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface PublishButtonTexts {
  idle: React.ReactNode;
  busy: React.ReactNode;
  done: React.ReactNode;
  error: React.ReactNode;
}

export interface PublishButtonProps extends ZonderBotsingen {
  /** Het publiceren zelf. `false` of een fout geeft de foutstatus. */
  onPublish?: () => boolean | void | Promise<boolean | void>;
  /** Minimale speelduur in ms. */
  duration?: number;
  resetAfter?: number | false;
  onDone?: () => void;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  texts?: Partial<PublishButtonTexts>;
}

const STANDAARD: PublishButtonTexts = {
  idle: "Publiceren",
  busy: "Bezig…",
  done: "Gepubliceerd",
  error: "Mislukt",
};

/**
 * PublishButton — wolkje met een pijl die blijft opstijgen zolang het
 * publiceren loopt, en een label dat per stap omhoog oprolt. Klaar wordt de
 * wolk een vinkje.
 */
export const PublishButton = React.forwardRef<HTMLButtonElement, PublishButtonProps>(
  function PublishButton(
    {
      onPublish,
      duration = 1600,
      resetAfter = 2400,
      onDone,
      variant = "dark",
      size = "md",
      texts,
      disabled,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const woorden = { ...STANDAARD, ...texts, ...(children ? { idle: children } : {}) };
    const { stage, run } = useAction({ onAction: onPublish, duration, resetAfter, onDone });

    const label = woorden[stage];

    // De knop verandert vloeiend van breedte wanneer het label wisselt: we
    // meten het nieuwe label en laten de rol daarnaartoe groeien of krimpen.
    const rol = React.useRef<HTMLSpanElement>(null);
    const [breedte, setBreedte] = React.useState<number>();
    React.useLayoutEffect(() => {
      const maat = rol.current?.querySelector<HTMLElement>(".ui-publish-measure");
      if (maat) setBreedte(maat.offsetWidth);
    }, [stage, label]);

    return (
      <button
        ref={ref}
        type="button"
        className={cn("ui-publish inline-flex items-center gap-[10px] h-[calc(40px_*_var(--density))] p-[0_18px_0_12px] border border-solid border-transparent rounded-sm text-sm font-semibold cursor-pointer [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast),_background_var(--dur)] [&:hover:not(:disabled)]:[transform:translateY(-1px)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default", `${KLASSEN_PUBLISH[String(variant)] ?? ""}`, `${KLASSEN_PUBLISH_2[String(size)] ?? ""}`, className)}
        data-state={stage}
        onClick={() => void run()}
        disabled={disabled || stage === "busy"}
        aria-live="polite"
        aria-busy={stage === "busy" || undefined}
        {...rest}
      >
        <span className="relative grid place-items-center w-[22px] h-[22px]" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            {stage === "done" || stage === "error" ? (
              <motion.span
                key="klaar"
                className="grid place-items-center w-[18px] h-[18px] rounded-full bg-[color:color-mix(in_oklab,_currentColor_28%,_transparent)] [.ui-publish[data-state='error']_&]:bg-red [.ui-publish[data-state='error']_&]:text-[color:#fff]"
                initial={rustig ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={rustig ? undefined : { scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 24 }}
              >
                <Icon name={stage === "done" ? "check" : "x"} size={11} strokeWidth={3} />
              </motion.span>
            ) : (
              <motion.span
                key="wolk"
                className="relative grid place-items-center w-[22px] h-[22px] [&>svg]:[transition:opacity_.25s_var(--ease),_transform_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:[&>svg]:opacity-[0] [.ui-publish[data-state='busy']_&]:[&>svg]:[transform:scale(.6)]"
                initial={rustig ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={rustig ? undefined : { scale: 0.6, opacity: 0 }}
              >
                <Icon name="cloud" size={18} />
                {/* Tijdens het publiceren glijden wolkjes langs een stilstaande pijl: je vliegt omhoog. */}
                <span className="absolute [inset:-6px_-4px] overflow-hidden pointer-events-none [&_svg]:absolute [&_svg]:left-[50%] [&_svg]:top-[50%] [&_svg]:opacity-[0] [&_svg]:text-current [&_svg]:[translate:-50%_-50%] [.ui-publish[data-state='busy']_&]:[&_svg]:[animation:lui-publish-sky_1.1s_linear_infinite] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:[animation-delay:-.55s] [.ui-publish[data-state='busy']_&]:[&_svg:nth-child(2)]:left-[36%]" aria-hidden="true">
                  <Icon name="cloud" size={15} />
                  <Icon name="cloud" size={12} />
                </span>
                <span className="absolute left-[50%] top-[55%] grid z-[1] [transform:translate(-50%,_-50%)] [transition:top_.3s_var(--ease-pop)] [.ui-publish[data-state='busy']_&]:top-[50%] [.ui-publish[data-state='busy']_&]:[animation:lui-publish-bob_.9s_var(--ease)_infinite_alternate]">
                  <Icon name="arrowUp" size={10} strokeWidth={2.8} />
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        <span className="relative grid overflow-hidden h-[1.3em] leading-[1.3em] [transition:width_.38s_var(--ease-pop)]" ref={rol} style={breedte ? { width: breedte } : undefined}>
          <span className="ui-publish-measure absolute invisible whitespace-nowrap pointer-events-none" aria-hidden="true">
            {label}
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={stage}
              className="[grid-area:1_/_1] whitespace-nowrap"
              initial={rustig ? false : { y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={rustig ? undefined : { y: "-110%", opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    );
  }
);
