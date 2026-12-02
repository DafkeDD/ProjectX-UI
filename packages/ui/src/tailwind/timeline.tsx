"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TIMELINE: Record<string, string> = {
  "item": "ui-timeline-item [--lui-timeline-color:var(--text-3)] relative flex gap-[14px] pb-[20px] last:pb-0 before:content-[''] before:absolute before:top-[var(--lui-timeline-dot)] before:bottom-0 before:left-[calc(var(--lui-timeline-dot)_/_2)] before:w-[1px] before:bg-border before:[translate:-0.5px_0] last:before:hidden data-[pending]:before:bg-[repeating-linear-gradient(_to_bottom,_var(--border)_0_4px,_transparent_4px_8px_)] [.ui-timeline-dense_&]:pb-[12px] [.ui-timeline-dense_&]:gap-[10px] [animation:lui-rise_.45s_var(--ease-out)_var(--lui-d,_0s)_backwards] [&:nth-child(2)]:[--lui-d:60ms] [&:nth-child(3)]:[--lui-d:120ms] [&:nth-child(4)]:[--lui-d:180ms] [&:nth-child(n+5)]:[--lui-d:240ms] before:[transform-origin:top] before:[animation:lui-timeline-line_.6s_var(--ease-out)_calc(var(--lui-d,_0s)_+_150ms)_backwards] [@supports(animation-timeline:_view())]:[animation:lui-rise_linear_both] [@supports(animation-timeline:_view())]:[animation-timeline:view()] [@supports(animation-timeline:_view())]:[animation-range:entry_0%_entry_70%] [@supports(animation-timeline:_view())]:before:[animation:lui-timeline-line_linear_both] [@supports(animation-timeline:_view())]:before:[animation-timeline:view()] [@supports(animation-timeline:_view())]:before:[animation-range:entry_20%_cover_45%]",
  "marker": "flex-none",
  "dot": "relative z-[1] grid place-items-center w-[var(--lui-timeline-dot)] h-[var(--lui-timeline-dot)] rounded-full bg-surface border border-solid border-border text-[color:var(--lui-timeline-color)] empty:after:content-[''] empty:after:w-[7px] empty:after:h-[7px] empty:after:rounded-full empty:after:bg-[color:var(--lui-timeline-color)] [&_svg]:w-[14px] [&_svg]:h-[14px] [.ui-timeline-item[data-active]_&]:border-[color:var(--lui-timeline-color)] [.ui-timeline-item[data-active]_&]:shadow-[0_0_0_3px_color-mix(in_srgb,_var(--lui-timeline-color)_16%,_transparent)] [.ui-timeline-dense_&]:[&_svg]:w-[11px] [.ui-timeline-dense_&]:[&_svg]:h-[11px] [animation:lui-pop-in_.45s_var(--ease-pop)_var(--lui-d,_0s)_backwards] [@supports(animation-timeline:_view())]:[animation:lui-pop-in_linear_both] [@supports(animation-timeline:_view())]:[animation-timeline:view()] [@supports(animation-timeline:_view())]:[animation-range:entry_10%_entry_80%]",
  "content": "min-w-0 pt-[3px] flex-1 [.ui-timeline-dense_&]:pt-0",
  "head": "flex items-baseline gap-[10px] flex-wrap",
  "title": "text-[13.5px] font-semibold text-text",
  "time": "ml-auto text-[12px] text-text-3 whitespace-nowrap",
  "by": "mt-[2px] text-[12.5px] text-text-3",
  "body": "mt-[7px] text-[13px] text-text-2 leading-[1.55]",
  "neutral": "[--lui-timeline-color:var(--text-3)]",
  "accent": "[--lui-timeline-color:var(--accent)]",
  "green": "[--lui-timeline-color:var(--green)]",
  "amber": "[--lui-timeline-color:var(--amber)]",
  "red": "[--lui-timeline-color:var(--red)]",
  "blue": "[--lui-timeline-color:var(--blue)]",
  "dense": "ui-timeline-dense [--lui-timeline-dot:18px]",
};

export type TimelineTone = "neutral" | "accent" | "green" | "amber" | "red" | "blue";

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  /** Compacte variant met kleinere stippen en minder ruimte. */
  dense?: boolean;
}

/** Timeline — verticale lijn met gebeurtenissen: audit-log, dossierverloop, statuswissels. */
export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { dense, className, ...rest },
  ref
) {
  return <ol ref={ref} className={cn("[--lui-timeline-dot:26px] list-none m-0 p-0 flex flex-col", dense && "ui-timeline-dense [--lui-timeline-dot:18px]", className)} {...rest} />;
});

export interface TimelineItemProps extends Omit<React.HTMLAttributes<HTMLLIElement>, "title"> {
  /** Icoon in de stip; zonder icoon blijft het een gevulde bol. */
  icon?: React.ReactNode;
  tone?: TimelineTone;
  /** Tijdstip of datum, rechts van de titel. */
  time?: React.ReactNode;
  title?: React.ReactNode;
  /** Wie de gebeurtenis veroorzaakte. */
  by?: React.ReactNode;
  /** Markeert dit als de huidige stap. */
  active?: boolean;
  /** Onderbroken lijn onder deze stip, voor wat nog moet komen. */
  pending?: boolean;
}

export const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(
  { icon, tone = "neutral", time, title, by, active, pending, className, children, ...rest },
  ref
) {
  return (
    <li
      ref={ref}
      className={cn("ui-timeline-item [--lui-timeline-color:var(--text-3)] relative flex gap-[14px] pb-[20px] last:pb-0 before:content-[''] before:absolute before:top-[var(--lui-timeline-dot)] before:bottom-0 before:left-[calc(var(--lui-timeline-dot)_/_2)] before:w-[1px] before:bg-border before:[translate:-0.5px_0] last:before:hidden data-[pending]:before:bg-[repeating-linear-gradient(_to_bottom,_var(--border)_0_4px,_transparent_4px_8px_)] [.ui-timeline-dense_&]:pb-[12px] [.ui-timeline-dense_&]:gap-[10px] [animation:lui-rise_.45s_var(--ease-out)_var(--lui-d,_0s)_backwards] [&:nth-child(2)]:[--lui-d:60ms] [&:nth-child(3)]:[--lui-d:120ms] [&:nth-child(4)]:[--lui-d:180ms] [&:nth-child(n+5)]:[--lui-d:240ms] before:[transform-origin:top] before:[animation:lui-timeline-line_.6s_var(--ease-out)_calc(var(--lui-d,_0s)_+_150ms)_backwards] [@supports(animation-timeline:_view())]:[animation:lui-rise_linear_both] [@supports(animation-timeline:_view())]:[animation-timeline:view()] [@supports(animation-timeline:_view())]:[animation-range:entry_0%_entry_70%] [@supports(animation-timeline:_view())]:before:[animation:lui-timeline-line_linear_both] [@supports(animation-timeline:_view())]:before:[animation-timeline:view()] [@supports(animation-timeline:_view())]:before:[animation-range:entry_20%_cover_45%]", `${KLASSEN_TIMELINE[String(tone)] ?? ""}`, className)}
      data-active={active ? "" : undefined}
      data-pending={pending ? "" : undefined}
      {...rest}
    >
      <span className="flex-none" aria-hidden="true">
        <span className="relative z-[1] grid place-items-center w-[var(--lui-timeline-dot)] h-[var(--lui-timeline-dot)] rounded-full bg-surface border border-solid border-border text-[color:var(--lui-timeline-color)] empty:after:content-[''] empty:after:w-[7px] empty:after:h-[7px] empty:after:rounded-full empty:after:bg-[color:var(--lui-timeline-color)] [&_svg]:w-[14px] [&_svg]:h-[14px] [.ui-timeline-item[data-active]_&]:border-[color:var(--lui-timeline-color)] [.ui-timeline-item[data-active]_&]:shadow-[0_0_0_3px_color-mix(in_srgb,_var(--lui-timeline-color)_16%,_transparent)] [.ui-timeline-dense_&]:[&_svg]:w-[11px] [.ui-timeline-dense_&]:[&_svg]:h-[11px] [animation:lui-pop-in_.45s_var(--ease-pop)_var(--lui-d,_0s)_backwards] [@supports(animation-timeline:_view())]:[animation:lui-pop-in_linear_both] [@supports(animation-timeline:_view())]:[animation-timeline:view()] [@supports(animation-timeline:_view())]:[animation-range:entry_10%_entry_80%]">{icon}</span>
      </span>

      <div className="min-w-0 pt-[3px] flex-1 [.ui-timeline-dense_&]:pt-0">
        {(title || time) && (
          <div className="flex items-baseline gap-[10px] flex-wrap">
            {title && <span className="text-[13.5px] font-semibold text-text">{title}</span>}
            {time && <time className="ml-auto text-[12px] text-text-3 whitespace-nowrap">{time}</time>}
          </div>
        )}
        {by && <div className="mt-[2px] text-[12.5px] text-text-3">{by}</div>}
        {children && <div className="mt-[7px] text-[13px] text-text-2 leading-[1.55]">{children}</div>}
      </div>
    </li>
  );
});
