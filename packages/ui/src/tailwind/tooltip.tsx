"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { composeRefs } from "../lib/slot";
import { useAnchorPosition, type Align, type Side } from "../lib/anchor";
import { usePresence } from "../lib/hooks";

export interface TooltipProps {
  /** Inhoud van de tooltip. */
  content: React.ReactNode;
  children: React.ReactElement;
  side?: Side;
  align?: Align;
  /** Vertraging in ms voordat de tooltip verschijnt. */
  delay?: number;
  offset?: number;
  disabled?: boolean;
  /** "accent": in de accentkleur (bv. de namen bij een ingeklapte zijbalk). */
  tone?: "default" | "accent";
}

/**
 * Tooltip — verschijnt bij hover én bij toetsenbordfocus.
 * Wikkel één element in: <Tooltip content="..."><Button/></Tooltip>
 */
export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delay = 220,
  offset = 8,
  disabled,
  tone = "default",
}: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const tipRef = React.useRef<HTMLDivElement | null>(null);
  const timer = React.useRef<number | null>(null);
  const id = React.useId();
  const { render, state } = usePresence(open, tipRef, 160);
  const position = useAnchorPosition(anchorRef, tipRef, render, { side, align, offset });

  const show = () => {
    if (disabled) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen(false);
  };

  React.useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);
  // Wordt de tooltip uitgeschakeld terwijl hij open staat (bv. een rail die openklapt), dan sluit hij.
  React.useEffect(() => {
    if (disabled) hide();
  }, [disabled]);

  const child = children as React.ReactElement<Record<string, unknown>>;
  const trigger = React.cloneElement(child, {
    ref: composeRefs(anchorRef, (child as unknown as { ref?: React.Ref<HTMLElement> }).ref),
    "aria-describedby": open ? `lui-tooltip-${id}` : undefined,
    onMouseEnter: (event: React.MouseEvent) => {
      (child.props.onMouseEnter as ((e: React.MouseEvent) => void) | undefined)?.(event);
      show();
    },
    onMouseLeave: (event: React.MouseEvent) => {
      (child.props.onMouseLeave as ((e: React.MouseEvent) => void) | undefined)?.(event);
      hide();
    },
    onFocus: (event: React.FocusEvent) => {
      (child.props.onFocus as ((e: React.FocusEvent) => void) | undefined)?.(event);
      if (!disabled) setOpen(true);
    },
    onBlur: (event: React.FocusEvent) => {
      (child.props.onBlur as ((e: React.FocusEvent) => void) | undefined)?.(event);
      hide();
    },
  } as Record<string, unknown>);

  return (
    <>
      {trigger}
      {render && (
        <Portal>
          <div
            ref={tipRef}
            id={`lui-tooltip-${id}`}
            role="tooltip"
            data-side={position.side}
            data-state={state}
            data-tone={tone === "accent" ? "accent" : undefined}
            className={cn("data-[state=closed]:pointer-events-none z-[var(--z-popover)] max-w-[260px] py-[7px] px-[10px] rounded-xs data-[tone=accent]:bg-accent data-[tone=accent]:text-accent-fg bg-text text-surface text-sm font-[550] leading-[1.4] shadow-md pointer-events-none [animation:lui-tooltip-in_.13s_var(--ease-out)_both] data-[state=closed]:[animation:lui-tooltip-out_.12s_var(--ease)_both] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms]")}
            style={{ ...position.style, opacity: position.ready ? 1 : 0 }}
          >
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}
