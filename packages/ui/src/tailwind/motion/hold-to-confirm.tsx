"use client";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";
import type { IconName } from "../../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_HOLD: Record<string, string> = {
  "sm": "h-[calc(32px_*_var(--density))] py-0 px-[12px] text-sm",
  "md": "h-[calc(38px_*_var(--density))] py-0 px-[16px] text-sm",
  "lg": "h-[calc(44px_*_var(--density))] py-0 px-[20px] text-base",
  "fill": "absolute inset-0 [transform-origin:left_center] bg-[color:color-mix(in_oklab,_var(--red)_16%,_transparent)] [.ui-hold[data-tone='accent']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_16%,_transparent)] [.ui-hold[data-state='done']_&]:bg-[color:color-mix(in_oklab,_var(--green)_16%,_transparent)]",
  "label": "relative inline-flex items-center gap-[7px]",
};

type ZonderBotsingen = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface HoldToConfirmProps extends ZonderBotsingen {
  /** Uitgevoerd zodra de knop lang genoeg is ingedrukt. */
  onConfirm: () => void;
  /** Hoe lang er ingedrukt moet worden, in milliseconden. */
  duration?: number;
  tone?: "accent" | "red";
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  /** Tekst tijdens het indrukken. */
  holdingLabel?: React.ReactNode;
  /** Tekst na het bevestigen. */
  doneLabel?: React.ReactNode;
  /** Hoe lang de bevestiging blijft staan; 0 laat hem staan. */
  resetAfter?: number;
}

/**
 * HoldToConfirm — knop die je even ingedrukt moet houden. Geen dialoog voor
 * "weet je het zeker", maar een handeling die je bewust volhoudt.
 */
export const HoldToConfirm = React.forwardRef<HTMLButtonElement, HoldToConfirmProps>(
  function HoldToConfirm(
    {
      onConfirm,
      duration = 1200,
      tone = "red",
      size = "md",
      icon,
      holdingLabel,
      doneLabel = "Bevestigd",
      resetAfter = 2000,
      disabled,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const [stand, setStand] = React.useState<"idle" | "busy" | "done">("idle");
    const timer = React.useRef<number | undefined>(undefined);
    const herstel = React.useRef<number | undefined>(undefined);

    React.useEffect(
      () => () => {
        window.clearTimeout(timer.current);
        window.clearTimeout(herstel.current);
      },
      []
    );

    const start = () => {
      if (disabled || stand !== "idle") return;
      setStand("busy");
      /* Bij rustige beweging is vasthouden onnodig traag; dan meteen bevestigen. */
      timer.current = window.setTimeout(
        () => {
          setStand("done");
          onConfirm();
          if (resetAfter > 0) herstel.current = window.setTimeout(() => setStand("idle"), resetAfter);
        },
        rustig ? 220 : duration
      );
    };

    const stop = () => {
      if (stand !== "busy") return;
      window.clearTimeout(timer.current);
      setStand("idle");
    };

    return (
      <button
        ref={ref}
        type="button"
        className={cn("ui-hold relative inline-flex items-center justify-center overflow-hidden border border-solid border-border-strong rounded-sm bg-surface text-text font-semibold cursor-pointer select-none [transition:border-color_var(--dur-fast),_color_var(--dur-fast)] data-[tone=red]:[border-color:color-mix(in_oklab,_var(--red)_45%,_var(--border))] data-[tone=red]:text-red data-[tone=accent]:[border-color:color-mix(in_oklab,_var(--accent)_45%,_var(--border))] data-[tone=accent]:text-accent focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed data-[state=done]:text-green data-[state=done]:[border-color:color-mix(in_oklab,_var(--green)_45%,_var(--border))]", `${KLASSEN_HOLD[String(size)] ?? ""}`, className)}
        data-tone={tone}
        data-state={stand}
        disabled={disabled}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            if (!event.repeat) start();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") stop();
        }}
        aria-live="polite"
        {...rest}
      >
        <motion.span
          className="absolute inset-0 [transform-origin:left_center] bg-[color:color-mix(in_oklab,_var(--red)_16%,_transparent)] [.ui-hold[data-tone='accent']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_16%,_transparent)] [.ui-hold[data-state='done']_&]:bg-[color:color-mix(in_oklab,_var(--green)_16%,_transparent)]"
          initial={false}
          animate={{ scaleX: stand === "idle" ? 0 : 1 }}
          transition={{
            duration: stand === "busy" ? (rustig ? 0.22 : duration / 1000) : 0.18,
            ease: "linear",
          }}
        />
        <span className="relative inline-flex items-center gap-[7px]">
          {stand === "done" ? (
            <>
              <Icon name="check" size={16} />
              {doneLabel}
            </>
          ) : (
            <>
              {icon && <Icon name={icon} size={16} />}
              {stand === "busy" && holdingLabel ? holdingLabel : children}
            </>
          )}
        </span>
      </button>
    );
  }
);
