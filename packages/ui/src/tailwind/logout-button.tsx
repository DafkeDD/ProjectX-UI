"use client";
import * as React from "react";
import { cn } from "./tw";

export interface LogoutButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Uitgevoerd zodra het mannetje door de deur is. */
  onLogout?: () => void | Promise<void>;
  /** Hoe lang de wandeling duurt, in ms. */
  duration?: number;
  /** Terug naar het begin na zoveel ms; false blijft op "weg" staan. */
  resetAfter?: number | false;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}

const VARIANT = {
  dark: "bg-text text-surface",
  light: "bg-surface text-text border-border-strong",
};
const SIZE = {
  sm: "h-[calc(34px*var(--density))] text-[13px]",
  md: "",
  lg: "h-[calc(46px*var(--density))] text-base",
};

/* Benen en armen zwaaien om de beurt: a en b in tegenfase. */
const LEDEMAAT = "transform-view";
const FASE_A =
  "logout-ready:animate-logout-swing group-data-[state=leaving]/logout:animate-logout-swing-fast";
const FASE_B =
  "logout-ready:animate-logout-swing-reverse group-data-[state=leaving]/logout:animate-logout-swing-fast-reverse";

/**
 * LogoutButton — knop met een mannetje dat bij het klikken door een deur
 * wegwandelt, waarna de deur dichtgaat. (Tailwind-versie)
 */
export const LogoutButton = React.forwardRef<HTMLButtonElement, LogoutButtonProps>(function LogoutButton(
  {
    onLogout,
    duration = 1100,
    resetAfter = 2200,
    variant = "dark",
    size = "md",
    disabled,
    className,
    style,
    children = "Uitloggen",
    ...rest
  },
  ref
) {
  const [stand, setStand] = React.useState<"idle" | "leaving" | "gone">("idle");
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const klik = () => {
    if (disabled || stand !== "idle") return;
    setStand("leaving");
    timers.current.push(
      window.setTimeout(async () => {
        setStand("gone");
        await onLogout?.();
        if (resetAfter !== false) {
          timers.current.push(window.setTimeout(() => setStand("idle"), resetAfter));
        }
      }, duration)
    );
  };

  return (
    <button
      ref={ref}
      type="button"
      data-slot="logout-button"
      data-state={stand}
      className={cn(
        "group/logout inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-sm border border-transparent",
        "h-[calc(40px*var(--density))] pr-2 pl-4 text-sm font-semibold",
        "transition-[background,box-shadow,transform] duration-[var(--dur-fast)]",
        "focus-visible:shadow-ring focus-visible:outline-none active:scale-[.97]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "motion-reduce:!transition-none motion-reduce:**:!animate-none motion-reduce:**:!transition-none",
        VARIANT[variant],
        SIZE[size],
        className
      )}
      style={{ ["--lui-logout-dur" as string]: `${duration}ms`, ...style }}
      disabled={disabled}
      onClick={klik}
      aria-live="polite"
      {...rest}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="grid h-full w-10 place-items-center border-s border-current/18 ps-1.5"
      >
        <svg viewBox="0 0 36 26" width="36" height="26" className="block overflow-visible">
          {/* deur: kozijn en deurblad dat dichtdraait */}
          <rect className="fill-accent/30" x="23" y="2" width="11" height="22" rx="1.5" />
          <rect
            className={cn(
              "origin-right scale-x-[.34] fill-accent transform-fill",
              "transition-transform duration-[calc(var(--lui-logout-dur)*.3)] ease-[var(--ease)]",
              "group-data-[state=gone]/logout:scale-x-100",
              "group-data-[state=leaving]/logout:scale-x-100 group-data-[state=leaving]/logout:delay-[calc(var(--lui-logout-dur)*.7)]"
            )}
            x="23"
            y="2"
            width="11"
            height="22"
            rx="1.5"
          />
          {/* het mannetje */}
          <g
            className={cn(
              "fill-none stroke-current [stroke-linecap:round] [stroke-width:1.8]",
              "transition-transform duration-[var(--dur)] ease-[var(--ease-out)] logout-ready:translate-x-[3px]",
              "group-data-[state=leaving]/logout:animate-logout-walk",
              "group-data-[state=gone]/logout:translate-x-[18px] group-data-[state=gone]/logout:opacity-0 group-data-[state=gone]/logout:transition-none"
            )}
          >
            <circle cx="9" cy="6" r="2.6" className="fill-current stroke-none" />
            <line x1="9" y1="9" x2="9" y2="16" />
            <line className={cn(LEDEMAAT, "origin-[9px_10.5px]", FASE_B)} x1="9" y1="10.5" x2="12.5" y2="14" />
            <line className={cn(LEDEMAAT, "origin-[9px_10.5px]", FASE_A)} x1="9" y1="10.5" x2="5.5" y2="14" />
            <line className={cn(LEDEMAAT, "origin-[9px_16px]", FASE_A)} x1="9" y1="16" x2="12" y2="22.5" />
            <line className={cn(LEDEMAAT, "origin-[9px_16px]", FASE_B)} x1="9" y1="16" x2="6" y2="22.5" />
          </g>
        </svg>
      </span>
    </button>
  );
});
