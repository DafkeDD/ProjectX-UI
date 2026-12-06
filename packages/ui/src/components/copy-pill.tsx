"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useCopyToClipboard } from "../lib/hooks";

export interface CopyPillProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children" | "onCopy"> {
  /** Wat er gekopieerd wordt. */
  value: string;
  /** Wat er op de pil staat; standaard de waarde zelf. */
  label?: React.ReactNode;
  copiedLabel?: React.ReactNode;
  /** Kleine regel in het wolkje boven de pil. */
  hint?: React.ReactNode;
  onCopy?: (value: string) => void;
  tone?: "accent" | "violet" | "blue" | "green";
}

/**
 * CopyPill — een link of code als pil: klik en hij kopieert. Er stijgt een wolkje met de
 * waarde op en de pil kleurt kort naar "Gekopieerd".
 */
export const CopyPill = React.forwardRef<HTMLButtonElement, CopyPillProps>(function CopyPill(
  { value, label, copiedLabel = "Gekopieerd", hint = "Klaar om te plakken", onCopy, tone = "accent", className, onClick, ...rest },
  ref
) {
  const { copied, copy } = useCopyToClipboard(1800);

  return (
    <span className={cn("lui-copypill", `lui-copypill-${tone}`, className)} data-state={copied ? "copied" : "idle"}>
      <span className="lui-copypill-bubble" aria-hidden="true">
        <span className="lui-copypill-hint">{hint}</span>
        <span className="lui-copypill-chip">
          <span className="lui-copypill-dot" />
          {value}
        </span>
      </span>
      <button
        ref={ref}
        type="button"
        className="lui-copypill-btn"
        aria-label={copied ? undefined : `Kopieer ${value}`}
        {...rest}
        onClick={async (event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (await copy(value)) onCopy?.(value);
        }}
      >
        {copied ? (
          <>
            <Icon name="check" size={16} />
            <span>{copiedLabel}</span>
          </>
        ) : (
          <>
            <span className="lui-copypill-icon" aria-hidden="true"><Icon name="copy" size={14} /></span>
            <span className="lui-copypill-text">{label ?? value}</span>
          </>
        )}
      </button>
      <span className="lui-sr-only" role="status" aria-live="polite">{copied ? copiedLabel : ""}</span>
    </span>
  );
});
