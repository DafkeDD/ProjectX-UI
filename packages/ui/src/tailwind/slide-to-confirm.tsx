"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SLIDECONFIRM: Record<string, string> = {
  "accent": "[--lui-slide-tone:var(--accent)]",
  "red": "[--lui-slide-tone:var(--red)]",
  "blue": "[--lui-slide-tone:var(--blue)]",
  "track": "relative [container-type:inline-size] overflow-hidden h-[52px] rounded-full [touch-action:pan-y] bg-surface-2 border border-solid border-border shadow-xs [.ui-slideconfirm[data-state='error']_&]:[animation:lui-slideconfirm-shake_.4s_var(--ease)]",
  "fill": "absolute inset-[0_auto_0_0] rounded-full w-[calc(var(--lui-slide)_*_(100%_-_52px)_+_50px)] bg-[color:color-mix(in_srgb,_var(--lui-slide-tone)_22%,_transparent)] [transition:width_var(--dur)_var(--ease),_background_var(--dur)_var(--ease)] [.ui-slideconfirm[data-state='dragging']_&]:[transition:none] [.ui-slideconfirm[data-ready]_&]:bg-[color:color-mix(in_srgb,_var(--lui-slide-tone)_40%,_transparent)] [.ui-slideconfirm[data-state='done']_&]:w-full [.ui-slideconfirm[data-state='done']_&]:bg-[color:var(--lui-slide-tone)]",
  "label": "absolute inset-0 flex items-center justify-center gap-[7px] p-[0_16px_0_56px] text-sm font-semibold text-text-2 whitespace-nowrap pointer-events-none [transition:color_var(--dur)_var(--ease),_padding_var(--dur)_var(--ease)] [.ui-slideconfirm[data-state='dragging']:not([data-ready])_&]:opacity-[calc(1_-_var(--lui-slide)_*_1.8)] [.ui-slideconfirm[data-ready]_&]:text-text [.ui-slideconfirm[data-ready]_&]:p-[0_56px_0_16px] [.ui-slideconfirm[data-state='busy']_&]:p-[0_56px_0_16px] [.ui-slideconfirm[data-state='busy']_&]:text-text [.ui-slideconfirm[data-state='done']_&]:py-0 [.ui-slideconfirm[data-state='done']_&]:px-[16px] [.ui-slideconfirm[data-state='done']_&]:text-text-inv [.ui-slideconfirm[data-state='done']_&]:[animation:lui-slideconfirm-in_.4s_var(--ease-pop)] [.ui-slideconfirm[data-state='error']_&]:text-red",
  "handle": "absolute top-[3px] left-[3px] z-[1] grid place-items-center w-[44px] h-[44px] p-0 border-0 rounded-full cursor-grab [touch-action:none] bg-[color:var(--lui-slide-tone)] text-text-inv shadow-sm [transform:translateX(calc(var(--lui-slide)_*_(100cqw_-_52px)))] [transition:transform_var(--dur-slow)_var(--ease-pop),_opacity_var(--dur)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default [.ui-slideconfirm[data-state='dragging']_&]:cursor-grabbing [.ui-slideconfirm[data-state='dragging']_&]:[transition:none] [.ui-slideconfirm[data-state='done']_&]:opacity-[0]",
  "disabled": "opacity-[.55]",
  "spin": "w-[16px] h-[16px] rounded-full border-[2px] border-solid border-[color:color-mix(in_srgb,_var(--text-inv)_35%,_transparent)] border-t-text-inv [animation:lui-slideconfirm-spin_.7s_linear_infinite]",
};

export type SlideToConfirmStage = "idle" | "dragging" | "busy" | "done" | "error";

export interface SlideToConfirmProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Tekst in de baan, bv. "Schuif om te betalen · €48". */
  label?: React.ReactNode;
  /** Tekst zodra de knop ver genoeg is: loslaten bevestigt. */
  releaseLabel?: React.ReactNode;
  busyLabel?: React.ReactNode;
  /** Tekst na bevestigen, bv. "Betaald · €48". */
  doneLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  /** Naam van de schuifknop voor schermlezers; Enter of spatie bevestigt ook. */
  handleLabel?: string;
  /** Doet de actie; `false` of een fout geeft de foutstatus. */
  onConfirm?: () => boolean | void | Promise<boolean | void>;
  /** Hoe ver (0–1) je moet schuiven. */
  threshold?: number;
  /** Na hoeveel ms de schuif terug naar het begin gaat; 0 = blijft staan. */
  resetAfter?: number;
  tone?: "green" | "accent" | "red" | "blue";
  disabled?: boolean;
}

/**
 * SlideToConfirm — schuif de knop naar rechts om te bevestigen. De baan kleurt mee,
 * loslaten voorbij de drempel bevestigt; anders veert de knop terug.
 */
export const SlideToConfirm = React.forwardRef<HTMLDivElement, SlideToConfirmProps>(function SlideToConfirm(
  {
    label = "Schuif om te bevestigen",
    releaseLabel = "Loslaten om te bevestigen",
    busyLabel = "Bezig…",
    doneLabel = "Bevestigd",
    errorLabel = "Niet gelukt, probeer opnieuw",
    handleLabel = "Schuif om te bevestigen",
    onConfirm,
    threshold = 0.9,
    resetAfter = 0,
    tone = "green",
    disabled,
    className,
    style,
    ...rest
  },
  ref
) {
  const [stage, setStage] = React.useState<SlideToConfirmStage>("idle");
  const [progress, setProgress] = React.useState(0);
  const track = React.useRef<HTMLDivElement>(null);
  const handle = React.useRef<HTMLButtonElement>(null);
  const drag = React.useRef<{ startX: number; room: number } | null>(null);
  const turn = React.useRef(0);
  React.useEffect(() => () => void (turn.current += 1), []);

  const locked = disabled || stage === "busy" || stage === "done";

  async function confirm() {
    const id = (turn.current += 1);
    setProgress(1);
    setStage("busy");
    let ok = true;
    try {
      ok = (await onConfirm?.()) !== false;
    } catch {
      ok = false;
    }
    if (id !== turn.current) return;
    setStage(ok ? "done" : "error");
    if (!ok) setProgress(0);
    if (ok && resetAfter > 0) {
      window.setTimeout(() => {
        if (id !== turn.current) return;
        setStage("idle");
        setProgress(0);
      }, resetAfter);
    }
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (locked || event.button !== 0) return;
    const baan = track.current;
    const knop = handle.current;
    if (!baan || !knop) return;
    const room = baan.clientWidth - knop.offsetWidth - 8;
    if (room <= 0) return;
    // Pak de knop vast, of het begin van de baan: zo lukt het ook terwijl de knop nog terugveert.
    const links = baan.getBoundingClientRect().left;
    const opKnop = knop.contains(event.target as Node);
    if (!opKnop && event.clientX - links > knop.offsetWidth + 16) return;
    drag.current = { startX: opKnop ? event.clientX : links + 4 + knop.offsetWidth / 2, room };
    baan.setPointerCapture?.(event.pointerId);
    setStage("dragging");
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const next = Math.min(1, Math.max(0, (event.clientX - d.startX) / d.room));
    setProgress(next);
  }

  function onPointerUp() {
    if (!drag.current) return;
    drag.current = null;
    if (progress >= threshold) void confirm();
    else {
      setStage("idle");
      setProgress(0);
    }
  }

  const klaar = stage === "dragging" && progress >= threshold;
  const tekst =
    stage === "busy" ? busyLabel : stage === "done" ? doneLabel : stage === "error" ? errorLabel : klaar ? releaseLabel : label;

  return (
    <div
      ref={ref}
      className={cn("ui-slideconfirm [--lui-slide-tone:var(--green)] w-full max-w-[320px] select-none [-webkit-user-select:none] motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_SLIDECONFIRM[String(tone)] ?? ""}`, disabled && "opacity-[.55]", className)}
      data-state={stage}
      data-ready={klaar || undefined}
      style={{ ...style, ["--lui-slide" as string]: progress }}
      {...rest}
    >
      <div
        ref={track}
        className="relative [container-type:inline-size] overflow-hidden h-[52px] rounded-full [touch-action:pan-y] bg-surface-2 border border-solid border-border shadow-xs [.ui-slideconfirm[data-state='error']_&]:[animation:lui-slideconfirm-shake_.4s_var(--ease)]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="absolute inset-[0_auto_0_0] rounded-full w-[calc(var(--lui-slide)_*_(100%_-_52px)_+_50px)] bg-[color:color-mix(in_srgb,_var(--lui-slide-tone)_22%,_transparent)] [transition:width_var(--dur)_var(--ease),_background_var(--dur)_var(--ease)] [.ui-slideconfirm[data-state='dragging']_&]:[transition:none] [.ui-slideconfirm[data-ready]_&]:bg-[color:color-mix(in_srgb,_var(--lui-slide-tone)_40%,_transparent)] [.ui-slideconfirm[data-state='done']_&]:w-full [.ui-slideconfirm[data-state='done']_&]:bg-[color:var(--lui-slide-tone)]" aria-hidden="true" />
        <span className="absolute inset-0 flex items-center justify-center gap-[7px] p-[0_16px_0_56px] text-sm font-semibold text-text-2 whitespace-nowrap pointer-events-none [transition:color_var(--dur)_var(--ease),_padding_var(--dur)_var(--ease)] [.ui-slideconfirm[data-state='dragging']:not([data-ready])_&]:opacity-[calc(1_-_var(--lui-slide)_*_1.8)] [.ui-slideconfirm[data-ready]_&]:text-text [.ui-slideconfirm[data-ready]_&]:p-[0_56px_0_16px] [.ui-slideconfirm[data-state='busy']_&]:p-[0_56px_0_16px] [.ui-slideconfirm[data-state='busy']_&]:text-text [.ui-slideconfirm[data-state='done']_&]:py-0 [.ui-slideconfirm[data-state='done']_&]:px-[16px] [.ui-slideconfirm[data-state='done']_&]:text-text-inv [.ui-slideconfirm[data-state='done']_&]:[animation:lui-slideconfirm-in_.4s_var(--ease-pop)] [.ui-slideconfirm[data-state='error']_&]:text-red" aria-live="polite">
          {stage === "done" && <Icon name="check" size={16} />}
          {tekst}
        </span>
        <button
          ref={handle}
          type="button"
          className="absolute top-[3px] left-[3px] z-[1] grid place-items-center w-[44px] h-[44px] p-0 border-0 rounded-full cursor-grab [touch-action:none] bg-[color:var(--lui-slide-tone)] text-text-inv shadow-sm [transform:translateX(calc(var(--lui-slide)_*_(100cqw_-_52px)))] [transition:transform_var(--dur-slow)_var(--ease-pop),_opacity_var(--dur)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default [.ui-slideconfirm[data-state='dragging']_&]:cursor-grabbing [.ui-slideconfirm[data-state='dragging']_&]:[transition:none] [.ui-slideconfirm[data-state='done']_&]:opacity-[0]"
          aria-label={handleLabel}
          disabled={locked}
          onClick={(event) => {
            // Een klik zonder slepen (toetsenbord: Enter of spatie) bevestigt meteen.
            if (event.detail === 0) void confirm();
          }}
        >
          {stage === "busy" ? <span className="w-[16px] h-[16px] rounded-full border-[2px] border-solid border-[color:color-mix(in_srgb,_var(--text-inv)_35%,_transparent)] border-t-text-inv [animation:lui-slideconfirm-spin_.7s_linear_infinite]" /> : <Icon name="arrowRight" size={18} />}
        </button>
      </div>
    </div>
  );
});
