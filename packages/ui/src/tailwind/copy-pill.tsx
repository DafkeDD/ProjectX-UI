"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useCopyToClipboard } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_COPYPILL: Record<string, string> = {
  "violet": "ui-copypill-violet [--lui-copypill-tone:var(--violet)]",
  "blue": "ui-copypill-blue [--lui-copypill-tone:var(--blue)]",
  "green": "ui-copypill-green [--lui-copypill-tone:var(--green)]",
  "btn": "inline-flex items-center justify-center gap-[10px] h-[46px] min-w-[210px] max-w-full p-[0_22px_0_6px] border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text shadow-xs text-sm font-semibold [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-copypill[data-state='copied']_&]:py-0 [.ui-copypill[data-state='copied']_&]:px-[22px] [.ui-copypill[data-state='copied']_&]:bg-[color:var(--lui-copypill-tone)] [.ui-copypill[data-state='copied']_&]:border-transparent [.ui-copypill[data-state='copied']_&]:text-accent-fg [.ui-copypill[data-state='copied']_&]:[animation:lui-copypill-pop_.45s_var(--ease-pop)] [.ui-copypill-green[data-state='copied']_&]:text-text-inv [.ui-copypill-blue[data-state='copied']_&]:text-text-inv [.ui-copypill-violet[data-state='copied']_&]:text-text-inv",
  "icon": "grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-surface border border-solid border-border text-text-2",
  "text": "flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-center",
  "bubble": "absolute bottom-[calc(100%_+_8px)] left-[50%] grid [justify-items:center] gap-[4px] pointer-events-none opacity-[0] [transform:translate(-50%,_10px)_scale(.9)] [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease-pop)] [.ui-copypill[data-state='copied']_&]:opacity-[1] [.ui-copypill[data-state='copied']_&]:[transform:translate(-50%,_0)]",
  "hint": "text-xs font-semibold text-[color:var(--lui-copypill-tone)] whitespace-nowrap",
  "chip": "inline-flex items-center gap-[6px] py-[5px] px-[12px] rounded-full bg-surface border border-solid border-border shadow-sm text-xs font-semibold whitespace-nowrap max-w-[260px] overflow-hidden text-ellipsis",
  "dot": "w-[6px] h-[6px] flex-none rounded-full bg-[color:var(--lui-copypill-tone)]",
};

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
    <span className={cn("ui-copypill [--lui-copypill-tone:var(--accent)] relative inline-flex justify-center motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_COPYPILL[String(tone)] ?? ""}`, className)} data-state={copied ? "copied" : "idle"}>
      <span className="absolute bottom-[calc(100%_+_8px)] left-[50%] grid [justify-items:center] gap-[4px] pointer-events-none opacity-[0] [transform:translate(-50%,_10px)_scale(.9)] [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease-pop)] [.ui-copypill[data-state='copied']_&]:opacity-[1] [.ui-copypill[data-state='copied']_&]:[transform:translate(-50%,_0)]" aria-hidden="true">
        <span className="text-xs font-semibold text-[color:var(--lui-copypill-tone)] whitespace-nowrap">{hint}</span>
        <span className="inline-flex items-center gap-[6px] py-[5px] px-[12px] rounded-full bg-surface border border-solid border-border shadow-sm text-xs font-semibold whitespace-nowrap max-w-[260px] overflow-hidden text-ellipsis">
          <span className="w-[6px] h-[6px] flex-none rounded-full bg-[color:var(--lui-copypill-tone)]" />
          {value}
        </span>
      </span>
      <button
        ref={ref}
        type="button"
        className="inline-flex items-center justify-center gap-[10px] h-[46px] min-w-[210px] max-w-full p-[0_22px_0_6px] border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text shadow-xs text-sm font-semibold [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-copypill[data-state='copied']_&]:py-0 [.ui-copypill[data-state='copied']_&]:px-[22px] [.ui-copypill[data-state='copied']_&]:bg-[color:var(--lui-copypill-tone)] [.ui-copypill[data-state='copied']_&]:border-transparent [.ui-copypill[data-state='copied']_&]:text-accent-fg [.ui-copypill[data-state='copied']_&]:[animation:lui-copypill-pop_.45s_var(--ease-pop)] [.ui-copypill-green[data-state='copied']_&]:text-text-inv [.ui-copypill-blue[data-state='copied']_&]:text-text-inv [.ui-copypill-violet[data-state='copied']_&]:text-text-inv"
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
            <span className="grid place-items-center flex-none w-[34px] h-[34px] rounded-full bg-surface border border-solid border-border text-text-2" aria-hidden="true"><Icon name="copy" size={14} /></span>
            <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-center">{label ?? value}</span>
          </>
        )}
      </button>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">{copied ? copiedLabel : ""}</span>
    </span>
  );
});
