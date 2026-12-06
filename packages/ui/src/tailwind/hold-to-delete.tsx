"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_HOLDDEL: Record<string, string> = {
  "amber": "[--lui-holddel-tone:var(--amber)]",
  "accent": "[--lui-holddel-tone:var(--accent)]",
  "pct": "absolute bottom-[calc(100%_+_6px)] left-[50%] [transform:translateX(-50%)] text-xs font-semibold text-text-3 tabular-nums opacity-[0] [transition:opacity_var(--dur)_var(--ease)] [.ui-holddel[data-state='holding']_&]:opacity-[1]",
  "btn": "relative overflow-hidden isolate inline-flex items-center h-[46px] min-w-[230px] p-[0_20px_0_6px] border border-solid border-border rounded-full cursor-pointer select-none [-webkit-user-select:none] bg-surface-2 text-text shadow-xs [touch-action:none] text-sm font-semibold [transition:background_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.55] disabled:cursor-default [.ui-holddel[data-state='holding']_&]:[transform:scale(.985)] [.ui-holddel[data-state='done']_&]:min-w-0 [.ui-holddel[data-state='done']_&]:py-0 [.ui-holddel[data-state='done']_&]:px-[22px] [.ui-holddel[data-state='done']_&]:cursor-default [.ui-holddel[data-state='done']_&]:bg-[color:var(--lui-holddel-tone)] [.ui-holddel[data-state='done']_&]:border-transparent [.ui-holddel[data-state='done']_&]:text-text-inv [.ui-holddel[data-state='done']_&]:[animation:lui-holddel-pop_.45s_var(--ease-pop)]",
  "fill": "absolute z-[-1] inset-[0_auto_0_0] w-[calc(var(--lui-holddel)_*_100%)] bg-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_24%,_transparent)] border-r-[2px] border-solid border-r-[color:var(--lui-holddel-tone)] [background-clip:padding-box] [.ui-holddel[data-state='idle']_&]:[transition:width_var(--dur-slow)_var(--ease-out)] [.ui-holddel[data-state='idle']_&]:border-r-transparent [.ui-holddel[data-state='done']_&]:hidden",
  "content": "inline-flex items-center gap-[10px] flex-1 [.ui-holddel[data-state='done']_&]:gap-[8px]",
  "icon": "grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_14%,_var(--surface))] text-[color:var(--lui-holddel-tone)] border border-solid border-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_30%,_transparent)]",
  "label": "flex-1 text-center whitespace-nowrap",
};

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
    <span className={cn("ui-holddel [--lui-holddel-tone:var(--red)] relative inline-flex flex-col items-center motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_HOLDDEL[String(tone)] ?? ""}`, className)} data-state={stage} style={style}>
      {showPercent && (
        <span className="absolute bottom-[calc(100%_+_6px)] left-[50%] [transform:translateX(-50%)] text-xs font-semibold text-text-3 tabular-nums opacity-[0] [transition:opacity_var(--dur)_var(--ease)] [.ui-holddel[data-state='holding']_&]:opacity-[1]" aria-hidden="true">
          {Math.round(voortgang * 100)}%
        </span>
      )}
      <button
        ref={ref}
        type="button"
        className="relative overflow-hidden isolate inline-flex items-center h-[46px] min-w-[230px] p-[0_20px_0_6px] border border-solid border-border rounded-full cursor-pointer select-none [-webkit-user-select:none] bg-surface-2 text-text shadow-xs [touch-action:none] text-sm font-semibold [transition:background_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.55] disabled:cursor-default [.ui-holddel[data-state='holding']_&]:[transform:scale(.985)] [.ui-holddel[data-state='done']_&]:min-w-0 [.ui-holddel[data-state='done']_&]:py-0 [.ui-holddel[data-state='done']_&]:px-[22px] [.ui-holddel[data-state='done']_&]:cursor-default [.ui-holddel[data-state='done']_&]:bg-[color:var(--lui-holddel-tone)] [.ui-holddel[data-state='done']_&]:border-transparent [.ui-holddel[data-state='done']_&]:text-text-inv [.ui-holddel[data-state='done']_&]:[animation:lui-holddel-pop_.45s_var(--ease-pop)]"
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
        <span className="absolute z-[-1] inset-[0_auto_0_0] w-[calc(var(--lui-holddel)_*_100%)] bg-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_24%,_transparent)] border-r-[2px] border-solid border-r-[color:var(--lui-holddel-tone)] [background-clip:padding-box] [.ui-holddel[data-state='idle']_&]:[transition:width_var(--dur-slow)_var(--ease-out)] [.ui-holddel[data-state='idle']_&]:border-r-transparent [.ui-holddel[data-state='done']_&]:hidden" aria-hidden="true" />
        <span className="inline-flex items-center gap-[10px] flex-1 [.ui-holddel[data-state='done']_&]:gap-[8px]">
          {klaar ? (
            <Icon name="check" size={16} />
          ) : (
            <span className="grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_14%,_var(--surface))] text-[color:var(--lui-holddel-tone)] border border-solid border-[color:color-mix(in_srgb,_var(--lui-holddel-tone)_30%,_transparent)]" aria-hidden="true">{icon ?? <Icon name="trash" size={15} />}</span>
          )}
          <span className="flex-1 text-center whitespace-nowrap">{klaar ? doneLabel : label}</span>
        </span>
      </button>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">{klaar ? doneLabel : ""}</span>
    </span>
  );
});
