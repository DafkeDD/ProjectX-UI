"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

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
      className={cn("lui-voicenote", `lui-voicenote-${tone}`, className)}
      data-state={stage}
      style={level != null ? ({ ["--lui-voicenote-level" as string]: Math.max(0.15, Math.min(1, level)) } as React.CSSProperties) : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && stage === "recording") annuleer();
      }}
      {...rest}
    >
      {stage === "recording" && <span className="lui-voicenote-listening" aria-hidden="true">{listeningLabel}</span>}
      <button
        ref={knop}
        type="button"
        className="lui-voicenote-btn"
        aria-label={stage === "recording" ? stopLabel : stage === "sent" ? undefined : recordLabel}
        aria-pressed={stage === "recording"}
        disabled={stage === "sent"}
        onClick={() => (stage === "recording" ? verstuur() : stage === "idle" ? void start() : undefined)}
      >
        {stage === "idle" && <Icon name="mic" size={18} />}
        {stage === "recording" && (
          <>
            <span className="lui-voicenote-rec" aria-hidden="true" />
            <span className={cn("lui-voicenote-wave", level != null && "lui-voicenote-wave-live")} aria-hidden="true">
              {Array.from({ length: STAAFJES }, (_, i) => (
                <i key={i} style={{ animationDelay: `${(i * 97) % 600}ms` }} />
              ))}
            </span>
            <span className="lui-voicenote-time">{tijd(seconden)}</span>
          </>
        )}
        {stage === "sent" && (
          <>
            <Icon name="check" size={16} />
            <span>{sentLabel(tijd(verstuurd))}</span>
          </>
        )}
      </button>
      <span className="lui-sr-only" role="status" aria-live="polite">
        {stage === "recording" ? listeningLabel : stage === "sent" ? sentLabel(tijd(verstuurd)) : ""}
      </span>
    </div>
  );
});
