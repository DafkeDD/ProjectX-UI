"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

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
      className={cn("lui-volume", `lui-volume-${tone}`, disabled && "lui-volume-disabled", className)}
      data-muted={v === 0 || undefined}
      data-max={v === 100 || undefined}
      style={{ ...style, ["--lui-volume" as string]: `${v}%` }}
    >
      {maxHint != null && <span className="lui-volume-hint" aria-hidden="true">{maxHint}</span>}
      <span className="lui-volume-fill" aria-hidden="true" />
      <button
        type="button"
        className="lui-volume-icon"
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
      <span className="lui-volume-label" aria-hidden="true">{label}</span>
      <span className="lui-volume-value" aria-hidden="true">{v}%</span>
      <input
        ref={ref}
        type="range"
        className="lui-volume-input"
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
