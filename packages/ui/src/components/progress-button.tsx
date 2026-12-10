"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon, type IconName } from "../icons/icon";

export type ProgressButtonState = "idle" | "busy" | "done";

export interface ProgressButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  state: ProgressButtonState;
  /** Voortgang van 0 tot 1 tijdens "busy"; zonder waarde loopt de animatie onbepaald. */
  progress?: number;
  /**
   * bar: brede knop met een vakje rechts; de vulling schuift van links naar rechts.
   * tile: vierkant icoonblok dat van onder vol loopt en groen wordt.
   * ring: donkere knop met een ring die zich sluit tot een vinkje.
   */
  variant?: "bar" | "tile" | "ring";
  labels?: Partial<Record<ProgressButtonState, string>>;
  /** Icoon in rust. */
  icon?: IconName;
  /** Kleine tekst onder de knop, bv. "1,5 van 2,4 MB". */
  caption?: React.ReactNode;
}

const LABELS: Record<ProgressButtonState, string> = { idle: "Uploaden", busy: "Bezig met uploaden", done: "Geüpload" };

/**
 * ProgressButton — knop die zelf toont hoe ver een taak is: in rust een pijl,
 * tijdens het werk een vulling of ring, en daarna een vinkje. In drie stijlen.
 */
export const ProgressButton = React.forwardRef<HTMLButtonElement, ProgressButtonProps>(function ProgressButton(
  { state, progress, variant = "bar", labels, icon = "upload", caption, className, style, ...rest },
  ref
) {
  const t = { ...LABELS, ...labels };
  const deel = state === "done" ? 1 : state === "busy" ? Math.max(0, Math.min(1, progress ?? 0)) : 0;
  const onbepaald = state === "busy" && progress === undefined;
  const id = React.useId();
  const teken = state === "done" ? "check" : icon;

  return (
    <span className={cn("lui-pbtn-wrap", className)} style={style}>
      <button
        ref={ref}
        type="button"
        className="lui-pbtn"
        data-variant={variant}
        data-state={state}
        data-indeterminate={onbepaald ? "" : undefined}
        aria-busy={state === "busy" || undefined}
        aria-label={variant === "tile" ? t[state] : undefined}
        aria-describedby={caption ? `${id}-sub` : undefined}
        style={{ ["--lui-pbtn-p" as string]: deel }}
        {...rest}
      >
        {variant === "bar" && (
          <>
            <span className="lui-pbtn-fill" aria-hidden="true" />
            <span className="lui-pbtn-label">{t[state]}</span>
            <span className="lui-pbtn-side" aria-hidden="true">
              <Icon name={teken} size={16} />
            </span>
          </>
        )}
        {variant === "tile" && (
          <>
            <span className="lui-pbtn-fill" aria-hidden="true" />
            <span className="lui-pbtn-icon" aria-hidden="true">
              <Icon name={teken} size={18} />
            </span>
          </>
        )}
        {variant === "ring" && (
          <>
            <span className="lui-pbtn-label">{t[state]}</span>
            <span className="lui-pbtn-side" aria-hidden="true">
              {state === "busy" ? (
                <svg viewBox="0 0 24 24" className="lui-pbtn-ring">
                  <circle cx="12" cy="12" r="9" pathLength={100} className="lui-pbtn-ring-bg" />
                  <circle cx="12" cy="12" r="9" pathLength={100} className="lui-pbtn-ring-fg" />
                </svg>
              ) : (
                <Icon name={teken} size={16} />
              )}
            </span>
          </>
        )}
      </button>
      {(caption || state === "busy") && (
        <span className="lui-pbtn-sub" id={`${id}-sub`} aria-live="polite">
          {caption ?? (progress !== undefined ? `${Math.round(deel * 100)}%` : null)}
        </span>
      )}
    </span>
  );
});
