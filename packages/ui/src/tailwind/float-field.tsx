"use client";
import * as React from "react";
import { cn } from "./tw";

export interface FloatFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "placeholder"> {
  /** Het label staat in het veld en zweeft naar boven zodra je typt of het veld focus krijgt. */
  label: string;
  /** Kleine uitleg onder het veld. */
  hint?: React.ReactNode;
  /** Foutmelding; kleurt het veld rood en zet aria-invalid. */
  error?: React.ReactNode;
}

/**
 * FloatField — tekstveld met een zwevend label: het label staat als plaatshouder in het veld
 * en schuift kleiner naar de rand zodra je erin klikt of iets typt.
 */
export const FloatField = React.forwardRef<HTMLInputElement, FloatFieldProps>(function FloatField(
  { label, hint, error, id, className, ...rest },
  ref
) {
  const auto = React.useId();
  const veld = id ?? auto;
  const uitleg = error || hint ? `${veld}-uitleg` : undefined;
  return (
    <div className={cn("ui-floatfield grid gap-[6px] min-w-0", className)} data-invalid={error ? "" : undefined}>
      <div className="relative">
        <input
          ref={ref}
          id={veld}
          className="ui-floatfield-input w-full h-[52px] p-[20px_14px_6px] rounded-md border border-solid border-border-strong bg-surface text-text text-[15px] outline-none [transition:border-color_var(--dur),_box-shadow_var(--dur)] focus:border-accent focus:shadow-ring disabled:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-[.7] [.ui-floatfield[data-invalid]_&]:border-red"
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={uitleg}
          {...rest}
        />
        <label htmlFor={veld} className="absolute left-[15px] top-[16px] text-text-3 text-[15px] pointer-events-none [transform-origin:left_top] [transition:transform_var(--dur)_var(--ease-out),_color_var(--dur)] [.ui-floatfield-input:focus+&]:[transform:translateY(-9px)_scale(.76)] [.ui-floatfield-input:not(:placeholder-shown)+&]:[transform:translateY(-9px)_scale(.76)] [.ui-floatfield-input:focus+&]:text-accent [.ui-floatfield[data-invalid]_&]:text-red motion-reduce:[transition:none]">{label}</label>
      </div>
      {error || hint ? (
        <p id={uitleg} className="m-0 pl-[2px] text-[12.5px] text-text-3 [.ui-floatfield[data-invalid]_&]:text-red">{error ?? hint}</p>
      ) : null}
    </div>
  );
});
