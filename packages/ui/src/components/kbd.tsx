"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { toetsLabel, useIsMac } from "../lib/hooks";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /**
   * Toetsen als reeks, bv. ["mod", "K"]. De namen mod, alt, shift, ctrl en enter
   * worden per platform getoond: "mod" is ⌘ op een Mac en Ctrl op Windows en Linux.
   */
  keys?: string[];
}

/** Kbd — toont een toetsaanslag of sneltoets. */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, className, children, ...rest },
  ref
) {
  const mac = useIsMac();
  if (keys?.length) {
    return (
      <span ref={ref as React.Ref<HTMLSpanElement>} className={cn("lui-kbd-group", className)} {...rest}>
        {keys.map((key, i) => (
          <kbd key={`${i}-${key}`} className="lui-kbd">
            {toetsLabel(key, mac)}
          </kbd>
        ))}
      </span>
    );
  }
  return (
    <kbd ref={ref as React.Ref<HTMLElement>} className={cn("lui-kbd", className)} {...rest}>
      {children}
    </kbd>
  );
});
