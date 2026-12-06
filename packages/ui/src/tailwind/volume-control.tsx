"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_VOLUME: Record<string, string> = {
  "accent": "[--lui-volume-tone:var(--accent)]",
  "violet": "[--lui-volume-tone:var(--violet)]",
  "green": "[--lui-volume-tone:var(--green)]",
  "fill": "absolute inset-[0_auto_0_0] w-[var(--lui-volume)] rounded-full bg-[color:color-mix(in_srgb,_var(--lui-volume-tone)_24%,_transparent)] border-r-[2px] border-solid border-r-[color:var(--lui-volume-tone)] [transition:width_var(--dur-fast)_var(--ease)] [.ui-volume[data-muted]_&]:opacity-[0] [.ui-volume[data-max]_&]:border-r-transparent [.ui-volume[data-max]_&]:bg-[color:color-mix(in_srgb,_var(--lui-volume-tone)_34%,_transparent)]",
  "icon": "relative z-[2] grid place-items-center flex-none w-[34px] h-[34px] p-0 border-0 rounded-full cursor-pointer bg-[color:var(--lui-volume-tone)] text-text-inv [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] active:[transform:scale(.9)] focus-visible:outline-none focus-visible:shadow-ring [.ui-volume[data-muted]_&]:bg-surface-3 [.ui-volume[data-muted]_&]:text-text-3",
  "label": "relative z-[1] flex-1 pointer-events-none [.ui-volume[data-muted]_&]:text-text-3",
  "value": "relative z-[1] pointer-events-none tabular-nums text-text-2",
  "input": "ui-volume-input absolute inset-0 z-[1] w-full h-full m-0 opacity-[0] [cursor:ew-resize] [touch-action:none] [.ui-volume-disabled_&]:cursor-default",
  "hint": "absolute left-[50%] bottom-[calc(100%_+_6px)] [transform:translate(-50%,_4px)] text-xs font-[650] text-[color:var(--lui-volume-tone)] opacity-[0] pointer-events-none [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur)_var(--ease)] [.ui-volume[data-max]_&]:opacity-[1] [.ui-volume[data-max]_&]:[transform:translate(-50%,_0)]",
  "disabled": "ui-volume-disabled opacity-[.55]",
};

export interface VolumeControlProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "size"> {
  /** 0–100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Tekst in de balk, bv. "Volume" of "Muziek". */
  label?: React.ReactNode;
  /** Kleine melding boven de balk op 100 %; null = geen. */
  maxHint?: React.ReactNode;
  muteLabel?: string;
  unmuteLabel?: string;
  tone?: "accent" | "blue" | "violet" | "green";
  step?: number;
}

/**
 * VolumeControl — brede volumebalk: sleep over de hele pil, of klik op het icoon om te dempen.
 * Op 100 % rekt de balk even uit. Onder de motorkap een echte <input type="range">.
 */
export const VolumeControl = React.forwardRef<HTMLInputElement, VolumeControlProps>(function VolumeControl(
  {
    value,
    defaultValue = 50,
    onValueChange,
    label = "Volume",
    maxHint = "Maximaal",
    muteLabel = "Dempen",
    unmuteLabel = "Geluid aan",
    tone = "blue",
    step = 1,
    className,
    style,
    disabled,
    "aria-label": ariaLabel,
    ...rest
  },
  ref
) {
  const [volume, setVolume] = useControllableState<number>({ value, defaultValue, onChange: onValueChange });
  const vorige = React.useRef(volume > 0 ? volume : 50);
  const v = Math.max(0, Math.min(100, volume));
  const icoon = v === 0 ? "volumeX" : v < 50 ? "volumeLow" : "volume";

  return (
    <div
      className={cn("ui-volume [--lui-volume-tone:var(--blue)] relative flex items-center gap-[10px] w-full max-w-[280px] h-[46px] p-[0_16px_0_6px] rounded-full bg-surface-2 border border-solid border-border shadow-xs text-sm font-semibold text-text [transform-origin:left_center] [&:has(.ui-volume-input:focus-visible)]:shadow-ring data-[max]:[animation:lui-volume-stretch_.5s_var(--ease-pop)] motion-reduce:[animation:none]! motion-reduce:[transition:none]! motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_VOLUME[String(tone)] ?? ""}`, disabled && "ui-volume-disabled opacity-[.55]", className)}
      data-muted={v === 0 || undefined}
      data-max={v === 100 || undefined}
      style={{ ...style, ["--lui-volume" as string]: `${v}%` }}
    >
      {maxHint != null && <span className="absolute left-[50%] bottom-[calc(100%_+_6px)] [transform:translate(-50%,_4px)] text-xs font-[650] text-[color:var(--lui-volume-tone)] opacity-[0] pointer-events-none [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur)_var(--ease)] [.ui-volume[data-max]_&]:opacity-[1] [.ui-volume[data-max]_&]:[transform:translate(-50%,_0)]" aria-hidden="true">{maxHint}</span>}
      <span className="absolute inset-[0_auto_0_0] w-[var(--lui-volume)] rounded-full bg-[color:color-mix(in_srgb,_var(--lui-volume-tone)_24%,_transparent)] border-r-[2px] border-solid border-r-[color:var(--lui-volume-tone)] [transition:width_var(--dur-fast)_var(--ease)] [.ui-volume[data-muted]_&]:opacity-[0] [.ui-volume[data-max]_&]:border-r-transparent [.ui-volume[data-max]_&]:bg-[color:color-mix(in_srgb,_var(--lui-volume-tone)_34%,_transparent)]" aria-hidden="true" />
      <button
        type="button"
        className="relative z-[2] grid place-items-center flex-none w-[34px] h-[34px] p-0 border-0 rounded-full cursor-pointer bg-[color:var(--lui-volume-tone)] text-text-inv [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] active:[transform:scale(.9)] focus-visible:outline-none focus-visible:shadow-ring [.ui-volume[data-muted]_&]:bg-surface-3 [.ui-volume[data-muted]_&]:text-text-3"
        aria-label={v === 0 ? unmuteLabel : muteLabel}
        aria-pressed={v === 0}
        disabled={disabled}
        onClick={() => {
          if (v === 0) setVolume(vorige.current || 50);
          else {
            vorige.current = v;
            setVolume(0);
          }
        }}
      >
        <Icon name={icoon} size={17} />
      </button>
      <span className="relative z-[1] flex-1 pointer-events-none [.ui-volume[data-muted]_&]:text-text-3" aria-hidden="true">{label}</span>
      <span className="relative z-[1] pointer-events-none tabular-nums text-text-2" aria-hidden="true">{v}%</span>
      <input
        ref={ref}
        type="range"
        className="ui-volume-input absolute inset-0 z-[1] w-full h-full m-0 opacity-[0] [cursor:ew-resize] [touch-action:none] [.ui-volume-disabled_&]:cursor-default"
        min={0}
        max={100}
        step={step}
        value={v}
        disabled={disabled}
        aria-label={ariaLabel ?? (typeof label === "string" ? label : "Volume")}
        aria-valuetext={`${v}%`}
        onChange={(event) => {
          const n = Number(event.target.value);
          if (n > 0) vorige.current = n;
          setVolume(n);
        }}
        {...rest}
      />
    </div>
  );
});
