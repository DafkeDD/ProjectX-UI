"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface TypingBubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Toont drie springende puntjes in plaats van het bericht. */
  typing?: boolean;
  /** Eigen bericht (rechts, accentkleur) of van de ander (links). */
  side?: "me" | "them";
  /** Tekst voor schermlezers terwijl er getypt wordt. */
  typingLabel?: string;
}

/**
 * TypingBubble — een chatballon die eerst puntjes toont en dan vloeiend uitrekt tot het bericht.
 * De breedte wordt gemeten en met een transitie aangepast; geen glans of verloop.
 */
export const TypingBubble = React.forwardRef<HTMLDivElement, TypingBubbleProps>(function TypingBubble(
  { typing = false, side = "them", typingLabel = "Aan het typen…", className, children, style, ...rest },
  ref
) {
  const inhoud = React.useRef<HTMLSpanElement>(null);
  const [maat, setMaat] = React.useState<{ w: number; h: number } | null>(null);

  React.useLayoutEffect(() => {
    const el = inhoud.current;
    if (!el) return;
    const meet = () => setMaat({ w: el.offsetWidth, h: el.offsetHeight });
    meet();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(meet);
    ro.observe(el);
    return () => ro.disconnect();
  }, [typing, children]);

  return (
    <div
      ref={ref}
      className={cn("lui-typing", className)}
      data-side={side}
      data-typing={typing ? "" : undefined}
      aria-live="polite"
      {...rest}
    >
      <div
        className="lui-typing-bubble"
        data-measured={maat ? "" : undefined}
        style={{ ...(maat ? { width: maat.w, height: maat.h } : null), ...style }}
      >
        <span ref={inhoud} className="lui-typing-content" key={typing ? "dots" : "msg"}>
          {typing ? (
            <span className="lui-typing-dots" role="img" aria-label={typingLabel}>
              <i />
              <i />
              <i />
            </span>
          ) : (
            children
          )}
        </span>
      </div>
    </div>
  );
});
