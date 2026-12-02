"use client";
import * as React from "react";
import { cn } from "./tw";
import { toetsLabel, useIsMac } from "../lib/hooks";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Toetsen als reeks, bv. ["mod", "K"]. De namen mod, alt, shift, ctrl en enter
   * worden per platform getoond: "mod" is ⌘ op een Mac en Ctrl op Windows en Linux.
   */
  keys?: string[];
}

const KEY =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-b-2 border-border bg-surface-3 px-1.5 font-mono text-[11px] leading-none font-semibold text-text-2";

/** Kbd — toont een toetsaanslag of sneltoets. (Tailwind-versie) */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, className, children, ...rest },
  ref
) {
  const mac = useIsMac();
  if (keys?.length) {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        data-slot="kbd-group"
        className={cn("inline-flex items-center gap-[3px]", className)}
        {...rest}
      >
        {keys.map((key, i) => (
          <kbd key={`${i}-${key}`} data-slot="kbd" className={KEY}>
            {toetsLabel(key, mac)}
          </kbd>
        ))}
      </span>
    );
  }
  return (
    <kbd ref={ref as React.Ref<HTMLElement>} data-slot="kbd" className={cn(KEY, className)} {...rest}>
      {children}
    </kbd>
  );
});
