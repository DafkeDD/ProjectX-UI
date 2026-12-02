"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useVoice, type UseVoiceOptions } from "../lib/use-voice";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_VOICE: Record<string, string> = {
  "pulse": "absolute inset-[-3px] rounded-[inherit] border-[2px] border-solid border-red opacity-[.6] [animation:lui-voice-pulse_1.4s_var(--ease-out)_infinite]",
  "sm": "w-[calc(30px_*_var(--density))] h-[calc(30px_*_var(--density))]",
  "lg": "w-[calc(46px_*_var(--density))] h-[calc(46px_*_var(--density))]",
};

export interface VoiceButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onError">,
    UseVoiceOptions {
  size?: "sm" | "md" | "lg";
  /** Wat te doen wanneer de browser geen spraak ondersteunt. */
  whenUnsupported?: "hide" | "disable" | "show";
  labelStart?: string;
  labelStop?: string;
}

/**
 * VoiceButton — microfoonknop die intikt op de spraakherkenning van de browser.
 * Toont een puls zolang er geluisterd wordt.
 */
export const VoiceButton = React.forwardRef<HTMLButtonElement, VoiceButtonProps>(
  function VoiceButton(
    {
      lang,
      continuous,
      onInterim,
      onFinal,
      onNotice,
      size = "md",
      whenUnsupported = "hide",
      labelStart = "Inspreken",
      labelStop = "Stop met luisteren",
      className,
      onClick,
      ...rest
    },
    ref
  ) {
    const voice = useVoice({ lang, continuous, onInterim, onFinal, onNotice });

    if (!voice.supported && whenUnsupported === "hide") return null;

    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={voice.listening}
        aria-label={voice.listening ? labelStop : labelStart}
        title={voice.listening ? labelStop : labelStart}
        disabled={!voice.supported && whenUnsupported === "disable"}
        data-listening={voice.listening ? "" : undefined}
        className={cn("relative inline-grid place-items-center flex-none w-[calc(38px_*_var(--density))] h-[calc(38px_*_var(--density))] border border-solid border-border rounded-full bg-surface text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[listening]:bg-red-tint data-[listening]:border-red-border data-[listening]:text-red", `${KLASSEN_VOICE[String(size)] ?? ""}`, className)}
        onClick={(event) => {
          onClick?.(event);
          voice.toggle();
        }}
        {...rest}
      >
        <Icon name="mic" size={size === "sm" ? 15 : size === "lg" ? 20 : 18} />
        {voice.listening && <span className="absolute inset-[-3px] rounded-[inherit] border-[2px] border-solid border-red opacity-[.6] [animation:lui-voice-pulse_1.4s_var(--ease-out)_infinite]" aria-hidden="true" />}
      </button>
    );
  }
);
