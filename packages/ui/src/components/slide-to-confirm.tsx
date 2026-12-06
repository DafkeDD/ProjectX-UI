"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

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
      className={cn("lui-slideconfirm", `lui-slideconfirm-${tone}`, disabled && "lui-slideconfirm-disabled", className)}
      data-state={stage}
      data-ready={klaar || undefined}
      style={{ ...style, ["--lui-slide" as string]: progress }}
      {...rest}
    >
      <div
        ref={track}
        className="lui-slideconfirm-track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="lui-slideconfirm-fill" aria-hidden="true" />
        <span className="lui-slideconfirm-label" aria-live="polite">
          {stage === "done" && <Icon name="check" size={16} />}
          {tekst}
        </span>
        <button
          ref={handle}
          type="button"
          className="lui-slideconfirm-handle"
          aria-label={handleLabel}
          disabled={locked}
          onClick={(event) => {
            // Een klik zonder slepen (toetsenbord: Enter of spatie) bevestigt meteen.
            if (event.detail === 0) void confirm();
          }}
        >
          {stage === "busy" ? <span className="lui-slideconfirm-spin" /> : <Icon name="arrowRight" size={18} />}
        </button>
      </div>
    </div>
  );
});
