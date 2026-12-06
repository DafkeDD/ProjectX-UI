"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_VOICENOTE: Record<string, string> = {
  "accent": "[--lui-voicenote-tone:var(--accent)]",
  "violet": "[--lui-voicenote-tone:var(--violet)]",
  "btn": "inline-flex items-center justify-center gap-[12px] w-[52px] h-[52px] p-0 overflow-hidden border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text-2 shadow-xs text-sm font-semibold whitespace-nowrap [transition:width_var(--dur-slow)_var(--ease-pop),_background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-voicenote[data-state='recording']_&]:w-[240px] [.ui-voicenote[data-state='recording']_&]:py-0 [.ui-voicenote[data-state='recording']_&]:px-[18px] [.ui-voicenote[data-state='recording']_&]:justify-between [.ui-voicenote[data-state='recording']_&]:text-text [.ui-voicenote[data-state='sent']_&]:w-auto [.ui-voicenote[data-state='sent']_&]:py-0 [.ui-voicenote[data-state='sent']_&]:px-[22px] [.ui-voicenote[data-state='sent']_&]:bg-[color:var(--lui-voicenote-tone)] [.ui-voicenote[data-state='sent']_&]:border-transparent [.ui-voicenote[data-state='sent']_&]:text-text-inv [.ui-voicenote[data-state='sent']_&]:cursor-default [.ui-voicenote[data-state='sent']_&]:[animation:lui-voicenote-pop_.45s_var(--ease-pop)]",
  "listening": "absolute bottom-[calc(100%_+_8px)] text-xs font-[650] text-[color:var(--lui-voicenote-tone)] [animation:lui-voicenote-in_var(--dur-slow)_var(--ease)]",
  "rec": "flex-none w-[10px] h-[10px] rounded-full bg-[color:var(--lui-voicenote-tone)] shadow-[0_0_0_4px_color-mix(in_srgb,_var(--lui-voicenote-tone)_20%,_transparent)] [animation:lui-voicenote-blink_1.2s_var(--ease)_infinite]",
  "wave": "inline-flex items-center gap-[3px] h-[24px] [&_i]:w-[3px] [&_i]:h-full [&_i]:rounded-full [&_i]:bg-[color:var(--lui-voicenote-tone)] [&_i]:[transform-origin:center] [&_i]:[animation:lui-voicenote-bar_.9s_var(--ease)_infinite_alternate] [&_i:nth-child(3n)]:[animation-duration:.7s] [&_i:nth-child(4n+1)]:[animation-duration:1.1s] motion-reduce:[&_i]:[transform:scaleY(.6)]",
  "wave-live": "[&_i]:[animation:none] [&_i]:[transform:scaleY(var(--lui-voicenote-level))] [&_i]:[transition:transform_80ms_linear]",
  "time": "min-w-[32px] text-right tabular-nums text-text-2",
};

export type VoiceNoteStage = "idle" | "recording" | "sent";

export interface VoiceNoteProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Start de echte opname (bv. MediaRecorder). Geef false terug om niet te starten. */
  onStart?: () => boolean | void | Promise<boolean | void>;
  /** Stopt de opname; krijgt de duur in seconden mee. */
  onSend?: (seconds: number) => void;
  /** Annuleren met Escape. */
  onCancel?: () => void;
  /** Na zoveel seconden stopt en verstuurt hij vanzelf. */
  maxDuration?: number;
  /** Geluidsniveau 0–1 van je eigen opname; zonder beweegt de golf vanzelf. */
  level?: number;
  recordLabel?: string;
  stopLabel?: string;
  listeningLabel?: React.ReactNode;
  /** Krijgt de duur als "0:02" mee. */
  sentLabel?: (duration: string) => React.ReactNode;
  /** Na hoeveel ms "Verzonden" weer de microfoon wordt. */
  resetAfter?: number;
  tone?: "red" | "accent" | "violet";
}

const STAAFJES = 15;

function tijd(seconden: number) {
  return `${Math.floor(seconden / 60)}:${String(seconden % 60).padStart(2, "0")}`;
}

/**
 * VoiceNote — ronde microfoonknop die openschuift tot een opnamebalk met golf en timer.
 * Nog een klik verstuurt: "Verzonden · 0:02". Escape annuleert.
 */
export const VoiceNote = React.forwardRef<HTMLDivElement, VoiceNoteProps>(function VoiceNote(
  {
    onStart,
    onSend,
    onCancel,
    maxDuration = 120,
    level,
    recordLabel = "Spraakbericht opnemen",
    stopLabel = "Stoppen en versturen",
    listeningLabel = "Aan het opnemen",
    sentLabel = (duur) => `Verzonden · ${duur}`,
    resetAfter = 2200,
    tone = "red",
    className,
    ...rest
  },
  ref
) {
  const [stage, setStage] = React.useState<VoiceNoteStage>("idle");
  const [seconden, setSeconden] = React.useState(0);
  const [verstuurd, setVerstuurd] = React.useState(0);
  const timer = React.useRef<number | undefined>(undefined);
  const terug = React.useRef<number | undefined>(undefined);
  const knop = React.useRef<HTMLButtonElement>(null);
  const tel = React.useRef(0);

  React.useEffect(
    () => () => {
      window.clearInterval(timer.current);
      window.clearTimeout(terug.current);
    },
    []
  );
  function verstuur() {
    window.clearInterval(timer.current);
    const duur = Math.max(1, tel.current);
    setVerstuurd(duur);
    setStage("sent");
    onSend?.(duur);
    if (resetAfter > 0) terug.current = window.setTimeout(() => setStage("idle"), resetAfter);
  }

  async function start() {
    if ((await onStart?.()) === false) return;
    tel.current = 0;
    setSeconden(0);
    setStage("recording");
    timer.current = window.setInterval(() => {
      tel.current += 1;
      setSeconden(tel.current);
      if (tel.current >= maxDuration) verstuur();
    }, 1000);
  }

  function annuleer() {
    window.clearInterval(timer.current);
    setStage("idle");
    onCancel?.();
    knop.current?.focus();
  }

  return (
    <div
      ref={ref}
      className={cn("ui-voicenote [--lui-voicenote-tone:var(--red)] relative inline-flex flex-col items-center motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_VOICENOTE[String(tone)] ?? ""}`, className)}
      data-state={stage}
      style={level != null ? ({ ["--lui-voicenote-level" as string]: Math.max(0.15, Math.min(1, level)) } as React.CSSProperties) : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && stage === "recording") annuleer();
      }}
      {...rest}
    >
      {stage === "recording" && <span className="absolute bottom-[calc(100%_+_8px)] text-xs font-[650] text-[color:var(--lui-voicenote-tone)] [animation:lui-voicenote-in_var(--dur-slow)_var(--ease)]" aria-hidden="true">{listeningLabel}</span>}
      <button
        ref={knop}
        type="button"
        className="inline-flex items-center justify-center gap-[12px] w-[52px] h-[52px] p-0 overflow-hidden border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text-2 shadow-xs text-sm font-semibold whitespace-nowrap [transition:width_var(--dur-slow)_var(--ease-pop),_background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-voicenote[data-state='recording']_&]:w-[240px] [.ui-voicenote[data-state='recording']_&]:py-0 [.ui-voicenote[data-state='recording']_&]:px-[18px] [.ui-voicenote[data-state='recording']_&]:justify-between [.ui-voicenote[data-state='recording']_&]:text-text [.ui-voicenote[data-state='sent']_&]:w-auto [.ui-voicenote[data-state='sent']_&]:py-0 [.ui-voicenote[data-state='sent']_&]:px-[22px] [.ui-voicenote[data-state='sent']_&]:bg-[color:var(--lui-voicenote-tone)] [.ui-voicenote[data-state='sent']_&]:border-transparent [.ui-voicenote[data-state='sent']_&]:text-text-inv [.ui-voicenote[data-state='sent']_&]:cursor-default [.ui-voicenote[data-state='sent']_&]:[animation:lui-voicenote-pop_.45s_var(--ease-pop)]"
        aria-label={stage === "recording" ? stopLabel : stage === "sent" ? undefined : recordLabel}
        aria-pressed={stage === "recording"}
        disabled={stage === "sent"}
        onClick={() => (stage === "recording" ? verstuur() : stage === "idle" ? void start() : undefined)}
      >
        {stage === "idle" && <Icon name="mic" size={18} />}
        {stage === "recording" && (
          <>
            <span className="flex-none w-[10px] h-[10px] rounded-full bg-[color:var(--lui-voicenote-tone)] shadow-[0_0_0_4px_color-mix(in_srgb,_var(--lui-voicenote-tone)_20%,_transparent)] [animation:lui-voicenote-blink_1.2s_var(--ease)_infinite]" aria-hidden="true" />
            <span className={cn("inline-flex items-center gap-[3px] h-[24px] [&_i]:w-[3px] [&_i]:h-full [&_i]:rounded-full [&_i]:bg-[color:var(--lui-voicenote-tone)] [&_i]:[transform-origin:center] [&_i]:[animation:lui-voicenote-bar_.9s_var(--ease)_infinite_alternate] [&_i:nth-child(3n)]:[animation-duration:.7s] [&_i:nth-child(4n+1)]:[animation-duration:1.1s] motion-reduce:[&_i]:[transform:scaleY(.6)]", level != null && "[&_i]:[animation:none] [&_i]:[transform:scaleY(var(--lui-voicenote-level))] [&_i]:[transition:transform_80ms_linear]")} aria-hidden="true">
              {Array.from({ length: STAAFJES }, (_, i) => (
                <i key={i} style={{ animationDelay: `${(i * 97) % 600}ms` }} />
              ))}
            </span>
            <span className="min-w-[32px] text-right tabular-nums text-text-2">{tijd(seconden)}</span>
          </>
        )}
        {stage === "sent" && (
          <>
            <Icon name="check" size={16} />
            <span>{sentLabel(tijd(verstuurd))}</span>
          </>
        )}
      </button>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">
        {stage === "recording" ? listeningLabel : stage === "sent" ? sentLabel(tijd(verstuurd)) : ""}
      </span>
    </div>
  );
});
