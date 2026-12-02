"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_MESSAGE: Record<string, string> = {
  "them": "ui-message-them self-start [transform-origin:bottom_left]",
  "me": "ui-message-me self-end flex-row-reverse [transform-origin:bottom_right]",
  "avatar": "flex-none self-end",
  "column": "flex flex-col min-w-0 gap-[4px]",
  "meta": "flex items-baseline gap-[8px] py-0 px-[2px] [.ui-message-me_&]:justify-end",
  "author": "text-[12.5px] font-semibold text-text-2",
  "time": "text-[11.5px] text-text-3",
  "bubble": "py-[10px] px-[13px] rounded-md bg-surface border border-solid border-border text-[13.5px] leading-[1.55] text-text [overflow-wrap:anywhere] [.ui-message-them_&]:[border-bottom-left-radius:var(--r-xs)] [.ui-message-me_&]:bg-accent [.ui-message-me_&]:border-accent [.ui-message-me_&]:text-accent-fg [.ui-message-me_&]:[border-bottom-right-radius:var(--r-xs)]",
  "internal": "bg-amber-tint border-amber-border text-text [.ui-message-me_&]:text-text",
  "internal-label": "block mb-[4px] text-[10.5px] font-bold tracking-[.04em] uppercase text-amber",
  "footer": "mt-[8px] pt-[8px] border-t border-solid border-t-[color:color-mix(in_srgb,_currentColor_14%,_transparent)] flex flex-wrap gap-[8px] text-[12.5px]",
  "status": "text-[11.5px] text-text-3 py-0 px-[2px] [.ui-message-me_&]:text-right",
};

export interface MessageThreadProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Springt bij nieuwe berichten naar beneden (standaard aan). */
  autoScroll?: boolean;
}

/**
 * MessageThread — verloop van een gesprek: ticket, interne notities, chat.
 * Combineert met Composer voor de invoer eronder.
 */
export const MessageThread = React.forwardRef<HTMLDivElement, MessageThreadProps>(function MessageThread(
  { autoScroll = true, className, children, ...rest },
  ref
) {
  const eigen = React.useRef<HTMLDivElement>(null);
  const aantal = React.Children.count(children);

  React.useEffect(() => {
    if (!autoScroll) return;
    const node = eigen.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [autoScroll, aantal]);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
      }}
      className={cn("flex flex-col gap-[14px] p-[18px] overflow-y-auto bg-surface-2 [&>:nth-child(2)]:[animation-delay:50ms] [&>:nth-child(3)]:[animation-delay:100ms] [&>:nth-child(4)]:[animation-delay:150ms] [&>:nth-child(5)]:[animation-delay:200ms] [&>:nth-child(n+6)]:[animation-delay:250ms]", className)}
      {...rest}
    >
      {children}
    </div>
  );
});

export interface MessageDayProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** Scheiding tussen dagen: "Vandaag", "20 maart". */
export const MessageDay = React.forwardRef<HTMLDivElement, MessageDayProps>(function MessageDay(
  { className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex items-center gap-[12px] text-[11.5px] font-[650] tracking-[.04em] uppercase text-text-3 before:content-[''] before:flex-1 before:h-[1px] before:bg-border after:content-[''] after:flex-1 after:h-[1px] after:bg-border [animation:lui-overlay-in_.4s_var(--ease)_backwards]", className)} {...rest}>
      <span>{children}</span>
    </div>
  );
});

export interface MessageProps extends React.HTMLAttributes<HTMLDivElement> {
  /** "me" rechts en in accentkleur, "them" links, "system" gecentreerd. */
  from?: "me" | "them" | "system";
  author?: React.ReactNode;
  time?: React.ReactNode;
  avatar?: React.ReactNode;
  /** Statusregel onder de bel, bijvoorbeeld "gelezen" of "verzonden". */
  status?: React.ReactNode;
  /** Interne notitie: amber, niet zichtbaar voor de klant. */
  internal?: boolean;
  /** Bijlagen of knoppen onder de tekst. */
  footer?: React.ReactNode;
}

export const Message = React.forwardRef<HTMLDivElement, MessageProps>(function Message(
  { from = "them", author, time, avatar, status, internal, footer, className, children, ...rest },
  ref
) {
  if (from === "system") {
    return (
      <div ref={ref} className={cn("self-center inline-flex items-center gap-[8px] py-[5px] px-[11px] rounded-full bg-surface-3 text-text-3 text-[12.5px] [animation:lui-overlay-in_.4s_var(--ease)_backwards]", className)} {...rest}>
        {children}
        {time && <time className="text-[11.5px] opacity-[.8]">{time}</time>}
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("flex gap-[10px] max-w-[78%] max-[560px]:max-w-[92%] [animation:lui-message-in_.38s_var(--ease-pop)_backwards]", `${KLASSEN_MESSAGE[String(from)] ?? ""}`, className)} {...rest}>
      {avatar && <span className="flex-none self-end">{avatar}</span>}
      <div className="flex flex-col min-w-0 gap-[4px]">
        {(author || time) && (
          <div className="flex items-baseline gap-[8px] py-0 px-[2px] [.ui-message-me_&]:justify-end">
            {author && <span className="text-[12.5px] font-semibold text-text-2">{author}</span>}
            {time && <time className="text-[11.5px] text-text-3">{time}</time>}
          </div>
        )}
        <div className={cn("py-[10px] px-[13px] rounded-md bg-surface border border-solid border-border text-[13.5px] leading-[1.55] text-text [overflow-wrap:anywhere] [.ui-message-them_&]:[border-bottom-left-radius:var(--r-xs)] [.ui-message-me_&]:bg-accent [.ui-message-me_&]:border-accent [.ui-message-me_&]:text-accent-fg [.ui-message-me_&]:[border-bottom-right-radius:var(--r-xs)]", internal && "bg-amber-tint border-amber-border text-text [.ui-message-me_&]:text-text")}>
          {internal && <span className="block mb-[4px] text-[10.5px] font-bold tracking-[.04em] uppercase text-amber">Interne notitie</span>}
          {children}
          {footer && <div className="mt-[8px] pt-[8px] border-t border-solid border-t-[color:color-mix(in_srgb,_currentColor_14%,_transparent)] flex flex-wrap gap-[8px] text-[12.5px]">{footer}</div>}
        </div>
        {status && <span className="text-[11.5px] text-text-3 py-0 px-[2px] [.ui-message-me_&]:text-right">{status}</span>}
      </div>
    </div>
  );
});
