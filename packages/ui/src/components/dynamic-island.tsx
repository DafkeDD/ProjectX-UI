"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div ref={ref} className={cn("lui-island", className)} data-state={open ? "open" : "closed"} {...rest}>
      <div ref={binnen} className="lui-island-pill">
        <button
          type="button"
          className="lui-island-toggle"
          aria-expanded={open}
          aria-label={label ?? (typeof title === "string" ? title : undefined)}
          onClick={() => setOpen(!open)}
        >
          <span className="lui-island-art" aria-hidden="true">{art}</span>
          <span className="lui-island-text">
            <span className="lui-island-title">{title}</span>
            {subtitle && <span className="lui-island-sub">{subtitle}</span>}
          </span>
          <span className="lui-island-activity" aria-hidden="true">
            {activity ?? (
              <span className="lui-island-eq">
                <i /><i /><i /><i />
              </span>
            )}
          </span>
        </button>
        {action && (
          <span className="lui-island-action" inert={open ? undefined : true}>
            {action}
          </span>
        )}
      </div>
    </div>
  );
});
