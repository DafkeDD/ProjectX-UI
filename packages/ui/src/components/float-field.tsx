"use client";
import * as React from "react";
import { cn } from "../lib/cn";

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
    <div className={cn("lui-floatfield", className)} data-invalid={error ? "" : undefined}>
      <div className="lui-floatfield-box">
        <input
          ref={ref}
          id={veld}
          className="lui-floatfield-input"
          placeholder=" "
          aria-invalid={error ? true : undefined}
          aria-describedby={uitleg}
          {...rest}
        />
        <label htmlFor={veld} className="lui-floatfield-label">{label}</label>
      </div>
      {error || hint ? (
        <p id={uitleg} className="lui-floatfield-hint">{error ?? hint}</p>
      ) : null}
    </div>
  );
});
