"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-ptr [--lui-ptr-y:0px] [--lui-ptr-p:0] relative overflow-hidden", className)}
      data-state={bezig ? "refreshing" : sleept ? "pulling" : "idle"}
      style={{ ...style, ["--lui-ptr-y" as string]: `${trek}px`, ["--lui-ptr-p" as string]: voortgang }}
      {...rest}
    >
      <div className="absolute z-[1] top-0 left-0 right-0 h-[var(--lui-ptr-y)] grid place-items-center pointer-events-none [transition:height_.35s_var(--ease-pop)] [.ui-ptr[data-state='pulling']_&]:[transition:none] motion-reduce:[transition:none]" aria-hidden="true">
        <span className="grid place-items-center w-[30px] h-[30px] rounded-full bg-surface text-text-3 shadow-sm border border-solid border-border opacity-[var(--lui-ptr-p)] [transform:rotate(calc(var(--lui-ptr-p)_*_300deg))_scale(calc(.6_+_var(--lui-ptr-p)_*_.4))] data-[ready]:text-accent data-[ready]:border-accent-border [.ui-ptr[data-state='refreshing']_&]:text-accent [.ui-ptr[data-state='refreshing']_&]:opacity-[1] [.ui-ptr[data-state='refreshing']_&]:[animation:lui-ptr-spin_.8s_linear_infinite] motion-reduce:[.ui-ptr[data-state='refreshing']_&]:[animation:none]" data-ready={voortgang >= 1 ? "" : undefined}>
          <Icon name="refresh" size={16} />
        </span>
      </div>
      <button type="button" className="absolute z-[2] top-[6px] left-[50%] inline-flex items-center gap-[6px] h-[30px] py-0 px-[12px] border border-solid border-border rounded-full bg-surface text-text text-[12.5px] font-semibold cursor-pointer [transform:translate(-50%,_-150%)] opacity-[0] focus-visible:outline-none focus-visible:shadow-ring focus-visible:[transform:translate(-50%,_0)] focus-visible:opacity-[1]" onClick={ververs} disabled={bezig}>
        <Icon name="refresh" size={14} />
        {refreshLabel}
      </button>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status">
        {bezig ? refreshingLabel : ""}
      </span>
      <div
        ref={scroller}
        className="overflow-y-auto [overscroll-behavior:contain] [touch-action:pan-x_pan-down] max-h-[inherit] h-full"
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
        <div className="[transform:translateY(var(--lui-ptr-y))] [transition:transform_.35s_var(--ease-pop)] [.ui-ptr[data-state='pulling']_&]:[transition:none] [.ui-ptr[data-state='pulling']_&]:select-none motion-reduce:[transition:none]">{children}</div>
      </div>
    </div>
  );
});
