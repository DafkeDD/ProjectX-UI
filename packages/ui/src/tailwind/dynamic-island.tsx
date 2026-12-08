"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState, useEscapeKey, useOutsideClick } from "../lib/hooks";

export interface DynamicIslandProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Hoes, icoon of avatar links. Ingeklapt wordt het een klein vierkantje. */
  art?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Knop rechts in de uitgeklapte stand, bv. "volgende nummer". */
  action?: React.ReactNode;
  /** Wat rechts in de ingeklapte pil staat; standaard een bewegend geluidsgolfje. */
  activity?: React.ReactNode;
  /** Naam voor schermlezers van de knop die openklapt. */
  label?: string;
}

/**
 * DynamicIsland — zwarte pil die openklapt tot een kaartje met hoes, titel en een actie,
 * zoals een melding van wat er nu speelt. Klik ernaast of Escape klapt hem weer in.
 * De pil blijft donker in elk thema (sidebar-ink-tokens).
 */
export const DynamicIsland = React.forwardRef<HTMLDivElement, DynamicIslandProps>(function DynamicIsland(
  {
    expanded,
    defaultExpanded = false,
    onExpandedChange,
    art,
    title,
    subtitle,
    action,
    activity,
    label,
    className,
    ...rest
  },
  ref
) {
  const [open, setOpen] = useControllableState<boolean>({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange });
  const binnen = React.useRef<HTMLDivElement>(null);
  useEscapeKey(() => setOpen(false), open);
  useOutsideClick([binnen], () => setOpen(false), open);

  return (
    <div ref={ref} className={cn("ui-island flex justify-center motion-reduce:[&_*]:[transition:none]!", className)} data-state={open ? "open" : "closed"} {...rest}>
      <div ref={binnen} className="relative flex items-center overflow-hidden w-[156px] h-[38px] rounded-full bg-[color:var(--sidebar-ink)] text-[color:var(--sidebar-ink-strong)] shadow-md [transition:width_.5s_var(--ease-pop),_height_.5s_var(--ease-pop),_border-radius_.5s_var(--ease-pop)] [.ui-island[data-state='open']_&]:w-[280px] [.ui-island[data-state='open']_&]:h-[72px] [.ui-island[data-state='open']_&]:rounded-[36px]">
        <button
          type="button"
          className="flex-1 min-w-0 h-full flex items-center gap-[12px] p-[0_12px_0_6px] border-0 bg-transparent text-[color:inherit] text-left cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--sidebar-ink-accent)]"
          aria-expanded={open}
          aria-label={label ?? (typeof title === "string" ? title : undefined)}
          onClick={() => setOpen(!open)}
        >
          <span className="flex-none grid place-items-center w-[26px] h-[26px] overflow-hidden rounded-full bg-accent text-accent-fg [transition:width_.5s_var(--ease-pop),_height_.5s_var(--ease-pop),_border-radius_.5s_var(--ease-pop),_margin_.5s_var(--ease-pop)] [&_svg]:w-[14px] [&_svg]:h-[14px] [.ui-island[data-state='open']_&]:w-[50px] [.ui-island[data-state='open']_&]:h-[50px] [.ui-island[data-state='open']_&]:rounded-lg [.ui-island[data-state='open']_&]:ml-[6px] [.ui-island[data-state='open']_&]:[&_svg]:w-[22px] [.ui-island[data-state='open']_&]:[&_svg]:h-[22px]" aria-hidden="true">{art}</span>
          <span className="flex-1 min-w-0 flex flex-col leading-[1.2] opacity-[0] [transform:translateY(4px)] [transition:opacity_.2s_var(--ease),_transform_.3s_var(--ease-out)] [.ui-island[data-state='open']_&]:opacity-[1] [.ui-island[data-state='open']_&]:[transform:none] [.ui-island[data-state='open']_&]:[transition-delay:.15s]">
            <span className="text-[14.5px] font-bold whitespace-nowrap overflow-hidden text-ellipsis">{title}</span>
            {subtitle && <span className="text-[12px] text-[color:var(--sidebar-ink-dim)] whitespace-nowrap overflow-hidden text-ellipsis">{subtitle}</span>}
          </span>
          <span className="flex-none grid place-items-center [transition:opacity_.2s_var(--ease)] [.ui-island[data-state='open']_&]:opacity-[0] [.ui-island[data-state='open']_&]:w-0 [.ui-island[data-state='open']_&]:overflow-hidden" aria-hidden="true">
            {activity ?? (
              <span className="flex items-center gap-[2px] h-[14px] [&_i]:block [&_i]:w-[3px] [&_i]:h-full [&_i]:rounded-full [&_i]:bg-[color:var(--sidebar-ink-accent)] [&_i]:[transform-origin:center] [&_i]:[animation:lui-island-eq_.9s_var(--ease)_infinite_alternate] [&_i:nth-child(2)]:[animation-delay:-.3s] [&_i:nth-child(3)]:[animation-delay:-.6s] [&_i:nth-child(4)]:[animation-delay:-.15s] motion-reduce:[&_i]:[animation:none] motion-reduce:[&_i]:[transform:scaleY(.6)]">
                <i /><i /><i /><i />
              </span>
            )}
          </span>
        </button>
        {action && (
          <span className="flex-none grid place-items-center w-0 opacity-[0] overflow-hidden [transition:width_.5s_var(--ease-pop),_opacity_.2s_var(--ease),_margin_.5s_var(--ease-pop)] [.ui-island[data-state='open']_&]:w-[44px] [.ui-island[data-state='open']_&]:mr-[14px] [.ui-island[data-state='open']_&]:opacity-[1] [.ui-island[data-state='open']_&]:[transition-delay:0s,_.2s,_0s] [&>button]:grid [&>button]:place-items-center [&>button]:w-[40px] [&>button]:h-[40px] [&>button]:p-0 [&>button]:border-0 [&>button]:rounded-full [&>button]:bg-[color:var(--sidebar-ink-hover)] [&>button]:text-[color:var(--sidebar-ink-strong)] [&>button]:cursor-pointer [&>button:hover]:bg-[color:var(--sidebar-ink-active)] [&>button:focus-visible]:outline-none [&>button:focus-visible]:shadow-[0_0_0_2px_var(--sidebar-ink-accent)]" inert={open ? undefined : true}>
            {action}
          </span>
        )}
      </div>
    </div>
  );
});
