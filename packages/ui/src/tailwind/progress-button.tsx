"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <span className={cn("inline-grid [justify-items:center] gap-[6px]", className)} style={style}>
      <button
        ref={ref}
        type="button"
        className="ui-pbtn [--lui-pbtn-h:calc(46px_*_var(--density))] relative isolate inline-flex items-center overflow-hidden h-[var(--lui-pbtn-h)] p-0 border-0 rounded-lg text-sm font-[650] cursor-pointer [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring active:[transform:scale(.97)] data-[state=busy]:[cursor:progress] data-[variant=bar]:min-w-[220px] data-[variant=bar]:bg-accent data-[variant=bar]:text-accent-fg data-[variant=tile]:w-[var(--lui-pbtn-h)] data-[variant=tile]:justify-center data-[variant=tile]:bg-[color:var(--sidebar-ink)] data-[variant=tile]:text-[color:var(--sidebar-ink-strong)] [&[data-variant='tile'][data-state='done']]:bg-green [&[data-variant='tile'][data-state='done']]:text-accent-fg data-[variant=ring]:min-w-[200px] data-[variant=ring]:bg-[color:var(--sidebar-ink)] data-[variant=ring]:text-[color:var(--sidebar-ink-strong)] data-[variant=ring]:pe-[5px] motion-reduce:[animation:none]! motion-reduce:[transition:none]! motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!"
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
            <span className="[.ui-pbtn[data-variant='bar']_&]:absolute [.ui-pbtn[data-variant='bar']_&]:inset-0 [.ui-pbtn[data-variant='bar']_&]:z-[0] [.ui-pbtn[data-variant='bar']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_80%,_var(--text))] [.ui-pbtn[data-variant='bar']_&]:[transform:scaleX(var(--lui-pbtn-p))] [.ui-pbtn[data-variant='bar']_&]:[transform-origin:left] [.ui-pbtn[data-variant='bar']_&]:[transition:transform_.35s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:[transform:scaleX(0)] [.ui-pbtn[data-variant='tile']_&]:absolute [.ui-pbtn[data-variant='tile']_&]:inset-0 [.ui-pbtn[data-variant='tile']_&]:z-[0] [.ui-pbtn[data-variant='tile']_&]:bg-green [.ui-pbtn[data-variant='tile']_&]:[transform:scaleY(var(--lui-pbtn-p))] [.ui-pbtn[data-variant='tile']_&]:[transform-origin:bottom] [.ui-pbtn[data-variant='tile']_&]:[transition:transform_.35s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:inset-[0_auto_0_0] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:w-[35%] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:[transform:none] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:[animation:lui-pbtn-heen_1.1s_var(--ease)_infinite_alternate] [.ui-pbtn[data-variant='tile'][data-indeterminate]_&]:[transform:scaleY(.5)] [.ui-pbtn[data-variant='tile'][data-indeterminate]_&]:[animation:lui-pbtn-golf_1.1s_var(--ease)_infinite_alternate]" aria-hidden="true" />
            <span className="relative z-[1] flex-1 py-0 px-[22px] text-center whitespace-nowrap">{t[state]}</span>
            <span className="relative z-[1] grid place-items-center w-[var(--lui-pbtn-h)] h-full flex-none [.ui-pbtn[data-variant='bar']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_78%,_var(--text))] [.ui-pbtn[data-variant='bar']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:bg-[color:var(--accent-soft)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:text-[color:var(--accent-text)] [.ui-pbtn[data-variant='bar']:is(:hover,_:focus-visible)[data-state='idle']_&]:[&_svg]:[animation:lui-pbtn-op_.6s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:[&_svg]:[animation:lui-pbtn-pop_.45s_var(--ease-out)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:[&_svg]:[animation:lui-pbtn-pop_.45s_var(--ease-out)] [.ui-pbtn[data-variant='ring']_&]:w-[calc(var(--lui-pbtn-h)_-_10px)] [.ui-pbtn[data-variant='ring']_&]:h-[calc(var(--lui-pbtn-h)_-_10px)] [.ui-pbtn[data-variant='ring']_&]:rounded-md [.ui-pbtn[data-variant='ring']_&]:bg-[color:color-mix(in_oklab,_var(--sidebar-ink-strong)_12%,_transparent)] [.ui-pbtn[data-variant='ring']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:bg-[color:var(--sidebar-ink-strong)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:text-[color:var(--sidebar-ink)]" aria-hidden="true">
              <Icon name={teken} size={16} />
            </span>
          </>
        )}
        {variant === "tile" && (
          <>
            <span className="[.ui-pbtn[data-variant='bar']_&]:absolute [.ui-pbtn[data-variant='bar']_&]:inset-0 [.ui-pbtn[data-variant='bar']_&]:z-[0] [.ui-pbtn[data-variant='bar']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_80%,_var(--text))] [.ui-pbtn[data-variant='bar']_&]:[transform:scaleX(var(--lui-pbtn-p))] [.ui-pbtn[data-variant='bar']_&]:[transform-origin:left] [.ui-pbtn[data-variant='bar']_&]:[transition:transform_.35s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:[transform:scaleX(0)] [.ui-pbtn[data-variant='tile']_&]:absolute [.ui-pbtn[data-variant='tile']_&]:inset-0 [.ui-pbtn[data-variant='tile']_&]:z-[0] [.ui-pbtn[data-variant='tile']_&]:bg-green [.ui-pbtn[data-variant='tile']_&]:[transform:scaleY(var(--lui-pbtn-p))] [.ui-pbtn[data-variant='tile']_&]:[transform-origin:bottom] [.ui-pbtn[data-variant='tile']_&]:[transition:transform_.35s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:inset-[0_auto_0_0] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:w-[35%] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:[transform:none] [.ui-pbtn[data-variant='bar'][data-indeterminate]_&]:[animation:lui-pbtn-heen_1.1s_var(--ease)_infinite_alternate] [.ui-pbtn[data-variant='tile'][data-indeterminate]_&]:[transform:scaleY(.5)] [.ui-pbtn[data-variant='tile'][data-indeterminate]_&]:[animation:lui-pbtn-golf_1.1s_var(--ease)_infinite_alternate]" aria-hidden="true" />
            <span className="[.ui-pbtn[data-variant='tile']_&]:relative [.ui-pbtn[data-variant='tile']_&]:z-[1] [.ui-pbtn[data-variant='tile']_&]:grid [.ui-pbtn[data-variant='tile'][data-state='done']_&]:[animation:lui-pbtn-pop_.45s_var(--ease-out)]" aria-hidden="true">
              <Icon name={teken} size={18} />
            </span>
          </>
        )}
        {variant === "ring" && (
          <>
            <span className="relative z-[1] flex-1 py-0 px-[22px] text-center whitespace-nowrap">{t[state]}</span>
            <span className="relative z-[1] grid place-items-center w-[var(--lui-pbtn-h)] h-full flex-none [.ui-pbtn[data-variant='bar']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_78%,_var(--text))] [.ui-pbtn[data-variant='bar']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:bg-[color:var(--accent-soft)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:text-[color:var(--accent-text)] [.ui-pbtn[data-variant='bar']:is(:hover,_:focus-visible)[data-state='idle']_&]:[&_svg]:[animation:lui-pbtn-op_.6s_var(--ease-out)] [.ui-pbtn[data-variant='bar'][data-state='done']_&]:[&_svg]:[animation:lui-pbtn-pop_.45s_var(--ease-out)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:[&_svg]:[animation:lui-pbtn-pop_.45s_var(--ease-out)] [.ui-pbtn[data-variant='ring']_&]:w-[calc(var(--lui-pbtn-h)_-_10px)] [.ui-pbtn[data-variant='ring']_&]:h-[calc(var(--lui-pbtn-h)_-_10px)] [.ui-pbtn[data-variant='ring']_&]:rounded-md [.ui-pbtn[data-variant='ring']_&]:bg-[color:color-mix(in_oklab,_var(--sidebar-ink-strong)_12%,_transparent)] [.ui-pbtn[data-variant='ring']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:bg-[color:var(--sidebar-ink-strong)] [.ui-pbtn[data-variant='ring'][data-state='done']_&]:text-[color:var(--sidebar-ink)]" aria-hidden="true">
              {state === "busy" ? (
                <svg viewBox="0 0 24 24" className="w-[22px] h-[22px] [transform:rotate(-90deg)] [&_circle]:[fill:none] [&_circle]:[stroke-width:2.5] [&_circle]:[stroke-linecap:round] [.ui-pbtn[data-indeterminate]_&]:[animation:lui-pbtn-draai_1s_linear_infinite]">
                  <circle cx="12" cy="12" r="9" pathLength={100} className="[stroke:color-mix(in_oklab,_currentColor_22%,_transparent)]" />
                  <circle cx="12" cy="12" r="9" pathLength={100} className="[stroke:currentColor] [stroke-dasharray:calc(var(--lui-pbtn-p)_*_100)_100] [transition:stroke-dasharray_.35s_var(--ease-out)] [.ui-pbtn[data-indeterminate]_&]:[stroke-dasharray:28_100]" />
                </svg>
              ) : (
                <Icon name={teken} size={16} />
              )}
            </span>
          </>
        )}
      </button>
      {(caption || state === "busy") && (
        <span className="text-[11.5px] text-text-3 tabular-nums min-h-[1em]" id={`${id}-sub`} aria-live="polite">
          {caption ?? (progress !== undefined ? `${Math.round(deel * 100)}%` : null)}
        </span>
      )}
    </span>
  );
});
