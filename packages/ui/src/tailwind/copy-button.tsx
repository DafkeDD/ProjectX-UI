"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useCopyToClipboard } from "../lib/hooks";

export interface CopyButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** Tekst die naar het klembord gaat. */
  value: string;
  /** Toont het label naast het icoon. */
  label?: React.ReactNode;
  /** Tekst na het kopiëren. */
  copiedLabel?: React.ReactNode;
  size?: "sm" | "md";
  variant?: "ghost" | "outline";
  onCopied?: (value: string) => void;
}

/** CopyButton — kopieert een waarde en bevestigt dat kort met een vinkje. (Tailwind-versie) */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  { value, label, copiedLabel = "Gekopieerd", size = "md", variant = "ghost", className, onCopied, onClick, ...rest },
  ref
) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <button
      ref={ref}
      type="button"
      data-copied={copied ? "" : undefined}
      aria-label={label ? undefined : copied ? String(copiedLabel) : "Kopiëren"}
      title={label ? undefined : "Kopiëren"}
      className={cn(
        "inline-flex h-[30px] min-w-[30px] cursor-pointer items-center justify-center gap-[7px] rounded-xs border border-transparent bg-transparent px-2",
        "text-[12.5px] font-semibold text-text-3 transition-[background,color,border-color] duration-[var(--dur-fast)]",
        "can-hover:bg-surface-3 can-hover:text-text focus-visible:shadow-ring focus-visible:outline-none",
        variant === "outline" && "border-border bg-surface can-hover:border-border-strong",
        size === "sm" && "h-6 min-w-6 px-1.5 text-[11.5px]",
        "data-[copied]:text-green",
        className
      )}
      onClick={async (event) => {
        onClick?.(event);
        const ok = await copy(value);
        if (ok) onCopied?.(value);
      }}
      {...rest}
    >
      <Icon name={copied ? "check" : "copy"} size={size === "sm" ? 13 : 15} />
      {label && <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
});
