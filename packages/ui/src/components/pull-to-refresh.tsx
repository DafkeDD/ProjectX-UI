"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

export interface PullToRefreshProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Wordt aangeroepen na ver genoeg trekken; zolang de belofte loopt, draait het rondje. */
  onRefresh: () => void | Promise<unknown>;
  /** Hoe ver (px) je moet trekken voor een verversing. */
  threshold?: number;
  /** Tekst voor schermlezers en de knop die alleen met het toetsenbord verschijnt. */
  refreshLabel?: string;
  refreshingLabel?: string;
}

/**
 * PullToRefresh — trek de lijst naar beneden: een rondje vult zich, en voorbij de drempel
 * ververst hij. Werkt met muis, touch en pen. Met het toetsenbord verschijnt een knop.
 */
export const PullToRefresh = React.forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  { onRefresh, threshold = 64, refreshLabel = "Verversen", refreshingLabel = "Bezig met verversen…", className, children, style, ...rest },
  ref
) {
  const [trek, setTrek] = React.useState(0);
  const [bezig, setBezig] = React.useState(false);
  const [sleept, setSleept] = React.useState(false);
  const start = React.useRef<{ y: number; id: number } | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);

  const ververs = async () => {
    if (bezig) return;
    setBezig(true);
    setTrek(threshold * 0.75);
    try {
      await onRefresh();
    } finally {
      setBezig(false);
      setTrek(0);
    }
  };

  const voortgang = Math.min(1, trek / threshold);

  return (
    <div
      ref={ref}
      className={cn("lui-ptr", className)}
      data-state={bezig ? "refreshing" : sleept ? "pulling" : "idle"}
      style={{ ...style, ["--lui-ptr-y" as string]: `${trek}px`, ["--lui-ptr-p" as string]: voortgang }}
      {...rest}
    >
      <div className="lui-ptr-indicator" aria-hidden="true">
        <span className="lui-ptr-spinner" data-ready={voortgang >= 1 ? "" : undefined}>
          <Icon name="refresh" size={16} />
        </span>
      </div>
      <button type="button" className="lui-ptr-key" onClick={ververs} disabled={bezig}>
        <Icon name="refresh" size={14} />
        {refreshLabel}
      </button>
      <span className="lui-sr-only" role="status">
        {bezig ? refreshingLabel : ""}
      </span>
      <div
        ref={scroller}
        className="lui-ptr-scroll"
        onPointerDown={(event) => {
          if (bezig || (scroller.current?.scrollTop ?? 0) > 0 || event.button > 0) return;
          start.current = { y: event.clientY, id: event.pointerId };
        }}
        onPointerMove={(event) => {
          const s = start.current;
          if (!s || s.id !== event.pointerId) return;
          const dy = event.clientY - s.y;
          if (dy <= 0) {
            if (sleept) setTrek(0);
            return;
          }
          if (!sleept) {
            setSleept(true);
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }
          // Rubberband: hoe verder, hoe stroever.
          setTrek(Math.min(threshold * 1.6, dy * 0.55));
        }}
        onPointerUp={() => {
          const klaar = trek >= threshold;
          start.current = null;
          setSleept(false);
          if (klaar) void ververs();
          else setTrek(0);
        }}
        onPointerCancel={() => {
          start.current = null;
          setSleept(false);
          setTrek(0);
        }}
      >
        <div className="lui-ptr-content">{children}</div>
      </div>
    </div>
  );
});
