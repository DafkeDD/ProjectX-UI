"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("ui-typing flex w-full justify-start data-[side=me]:justify-end", className)}
      data-side={side}
      data-typing={typing ? "" : undefined}
      aria-live="polite"
      {...rest}
    >
      <div
        className="ui-typing-bubble relative overflow-hidden [box-sizing:content-box] rounded-[18px_18px_18px_6px] bg-surface-2 text-text [transition:width_var(--dur-slow)_var(--ease-pop),_height_var(--dur-slow)_var(--ease-pop)] [.ui-typing[data-side='me']_&]:rounded-[18px_18px_6px_18px] [.ui-typing[data-side='me']_&]:bg-accent [.ui-typing[data-side='me']_&]:text-accent-fg motion-reduce:[transition:none]"
        data-measured={maat ? "" : undefined}
        style={{ ...(maat ? { width: maat.w, height: maat.h } : null), ...style }}
      >
        <span ref={inhoud} className="absolute top-0 left-0 inline-block w-[max-content] max-w-[260px] py-[9px] px-[14px] text-sm leading-[1.4] whitespace-normal [overflow-wrap:anywhere] [animation:lui-typing-in_var(--dur-slow)_var(--ease-out)] [.ui-typing[data-side='me']_&]:left-auto [.ui-typing[data-side='me']_&]:right-0 [.ui-typing-bubble:not([data-measured])_&]:static motion-reduce:[animation:none]" key={typing ? "dots" : "msg"}>
          {typing ? (
            <span className="inline-flex items-center gap-[4px] h-[1.4em] [&_i]:w-[7px] [&_i]:h-[7px] [&_i]:rounded-full [&_i]:bg-current [&_i]:opacity-[.45] [&_i]:[animation:lui-typing-hop_1.1s_var(--ease)_infinite] [&_i:nth-child(2)]:[animation-delay:.15s] [&_i:nth-child(3)]:[animation-delay:.3s] motion-reduce:[&_i]:[animation:none]" role="img" aria-label={typingLabel}>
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
