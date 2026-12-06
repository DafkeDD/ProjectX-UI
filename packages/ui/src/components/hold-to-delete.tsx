"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

export interface HoldToDeleteProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label?: React.ReactNode;
  doneLabel?: React.ReactNode;
  /** Hoe lang (ms) je moet ingedrukt houden. */
  duration?: number;
  /** Wordt aangeroepen zodra de balk vol is. */
  onConfirm?: () => void;
  /** Na hoeveel ms de knop terugkeert; 0 = blijft op "Verwijderd". */
  resetAfter?: number;
  /** Toon het percentage boven de knop tijdens het vasthouden. */
  showPercent?: boolean;
  tone?: "red" | "amber" | "accent";
  icon?: React.ReactNode;
}

/**
 * HoldToDelete — houd de knop ingedrukt (muis, vinger, Enter of spatie): hij vult zich
 * van links naar rechts. Loslaten voor het einde laat hem teruglopen.
 */
export const HoldToDelete = React.forwardRef<HTMLButtonElement, HoldToDeleteProps>(function HoldToDelete(
  {
    label = "Ingedrukt houden om te verwijderen",
    doneLabel = "Verwijderd",
    duration = 1200,
    onConfirm,
    resetAfter = 2200,
    showPercent = true,
    tone = "red",
    icon,
    className,
    disabled,
    style,
    ...rest
  },
  ref
) {
  const [voortgang, setVoortgang] = React.useState(0);
  const [stage, setStage] = React.useState<"idle" | "holding" | "done">("idle");
  const frame = React.useRef(0);
  const begin = React.useRef(0);
  const reset = React.useRef<number | undefined>(undefined);
  const onConfirmRef = React.useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  React.useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(reset.current);
    },
    []
  );

  function start() {
    if (disabled || stage !== "idle") return;
    begin.current = performance.now();
    setStage("holding");
    const stap = (nu: number) => {
      const p = Math.min(1, (nu - begin.current) / duration);
      setVoortgang(p);
      if (p < 1) {
        frame.current = requestAnimationFrame(stap);
        return;
      }
      setStage("done");
      onConfirmRef.current?.();
      if (resetAfter > 0) {
        reset.current = window.setTimeout(() => {
          setStage("idle");
          setVoortgang(0);
        }, resetAfter);
      }
    };
    frame.current = requestAnimationFrame(stap);
  }

  function stop() {
    if (stage !== "holding") return;
    cancelAnimationFrame(frame.current);
    setStage("idle");
    setVoortgang(0);
  }

  const klaar = stage === "done";

  return (
    <span className={cn("lui-holddel", `lui-holddel-${tone}`, className)} data-state={stage} style={style}>
      {showPercent && (
        <span className="lui-holddel-pct" aria-hidden="true">
          {Math.round(voortgang * 100)}%
        </span>
      )}
      <button
        ref={ref}
        type="button"
        className="lui-holddel-btn"
        disabled={disabled}
        aria-disabled={klaar || undefined}
        style={{ ["--lui-holddel" as string]: voortgang }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={(event) => {
          if ((event.key === " " || event.key === "Enter") && !event.repeat) {
            event.preventDefault();
            start();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") stop();
        }}
        onContextMenu={(event) => event.preventDefault()}
        {...rest}
      >
        <span className="lui-holddel-fill" aria-hidden="true" />
        <span className="lui-holddel-content">
          {klaar ? (
            <Icon name="check" size={16} />
          ) : (
            <span className="lui-holddel-icon" aria-hidden="true">{icon ?? <Icon name="trash" size={15} />}</span>
          )}
          <span className="lui-holddel-label">{klaar ? doneLabel : label}</span>
        </span>
      </button>
      <span className="lui-sr-only" role="status" aria-live="polite">{klaar ? doneLabel : ""}</span>
    </span>
  );
});
