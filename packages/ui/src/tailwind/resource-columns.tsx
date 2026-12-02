"use client";
import * as React from "react";
import { cn } from "./tw";
import { formatTime } from "../lib/date";
import {
  type ScheduleEvent,
  type ScheduleResource,
  countBookable,
  groupByResource,
} from "../lib/schedule";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TONE: Record<string, string> = {
  "accent": "bg-accent",
  "green": "bg-green",
  "amber": "bg-amber",
  "red": "bg-red",
  "blue": "bg-blue",
  "violet": "bg-violet",
  "neutral": "bg-text-3",
};

export interface ResourceColumnsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kolommen: artsen, kamers, monteurs … */
  resources: ScheduleResource[];
  events: ScheduleEvent[];
  /** Lege kolommen krimpen tot een smalle rail met alleen de naam. */
  collapseEmpty?: boolean;
  /** Minimale breedte van een kolom voordat er horizontaal gescrold wordt. */
  minColumnWidth?: number;
  /** Maximale hoogte van de lijst in een kolom. */
  maxHeight?: number | string;
  emptyLabel?: React.ReactNode;
  /** Tekst achter het aantal, bv. "afspraken". */
  countLabel?: string;
  onEventClick?: (event: ScheduleEvent) => void;
  /** Knoppen rechts in de kolomkop. */
  renderResourceActions?: (resource: ScheduleResource) => React.ReactNode;
  /** Knoppen rechts in een rij. */
  renderEventActions?: (event: ScheduleEvent) => React.ReactNode;
  /** Eigen inhoud voor een rij. */
  renderEvent?: (event: ScheduleEvent) => React.ReactNode;
}

/**
 * ResourceColumns — de klassieke dagagenda: één kolom per arts of kamer, met
 * daarin een lijst van tijd, status en naam. Met `collapseEmpty` schuiven
 * kolommen zonder afspraken samen tot een smalle rail, zodat de drukke kolommen
 * alle ruimte krijgen.
 */
export const ResourceColumns = React.forwardRef<HTMLDivElement, ResourceColumnsProps>(
  function ResourceColumns(
    {
      resources,
      events,
      collapseEmpty,
      minColumnWidth = 230,
      maxHeight = 460,
      emptyLabel = "Geen afspraken",
      countLabel = "afspraken",
      onEventClick,
      renderResourceActions,
      renderEventActions,
      renderEvent,
      className,
      ...rest
    },
    ref
  ) {
    const byResource = React.useMemo(() => groupByResource(events, resources), [events, resources]);

    return (
      <div ref={ref} className={cn("flex items-stretch gap-[12px] overflow-x-auto [-webkit-overflow-scrolling:touch] pb-[4px] min-w-0", className)} {...rest}>
        {resources.map((resource) => {
          const list = byResource.get(resource.key) ?? [];
          const empty = list.length === 0;
          const collapsed = Boolean(collapseEmpty && empty);

          if (collapsed) {
            return (
              <div className="flex flex-col border border-border rounded-lg shadow-sm overflow-hidden data-[today]:border-accent-border [flex:0_0_54px] min-w-[54px] bg-surface-2 border-dashed" key={resource.key}>
                <div className="flex-1 flex flex-col items-center gap-[12px] py-[14px] px-0">
                  {resource.media}
                  <span className="[writing-mode:vertical-rl] [text-orientation:mixed] text-[12px] font-semibold text-text-3 whitespace-nowrap">{resource.label} · vrij</span>
                </div>
              </div>
            );
          }

          return (
            <div
              className="flex-1 min-w-0 flex flex-col bg-surface border border-solid border-border rounded-lg shadow-sm overflow-hidden data-[today]:border-accent-border"
              key={resource.key}
              style={{ minWidth: minColumnWidth }}
              data-today={resource.today ? "" : undefined}
            >
              <div className="flex items-center gap-[10px] py-[11px] px-[13px] border-b border-solid border-b-border bg-surface-2">
                {resource.media && <span className="flex-none flex">{resource.media}</span>}
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-[650] text-text overflow-hidden text-ellipsis whitespace-nowrap">{resource.label}</div>
                  <div className="text-[11.5px] text-text-3 mt-[1px]">
                    {resource.sublabel ?? `${countBookable(list)} ${countLabel}`}
                  </div>
                </div>
                {renderResourceActions && (
                  <div className="flex-none flex gap-[4px]">{renderResourceActions(resource)}</div>
                )}
              </div>

              <div className="overflow-y-auto [overscroll-behavior:contain] p-[5px]" style={{ maxHeight }}>
                {empty ? (
                  <div className="py-[26px] px-[12px] text-center text-[12.5px] text-text-3 [font-style:italic]">{emptyLabel}</div>
                ) : (
                  list.map((event) =>
                    event.blocked ? (
                      <div className="ui-rescol-blocked flex items-center gap-[9px] py-[8px] px-[9px] rounded-sm mt-[2px] [background-image:repeating-linear-gradient(_-45deg,_var(--red-tint)_0,_var(--red-tint)_4px,_var(--surface)_4px,_var(--surface)_9px_)] border border-solid border-[color:color-mix(in_srgb,_var(--red)_22%,_transparent)]" key={event.id}>
                        <span className="flex-none w-[42px] text-[12px] font-[650] text-text-2 tabular-nums [.ui-rescol-blocked_&]:text-red">{formatTime(event.start)}</span>
                        <span className="text-[12.5px] font-semibold text-red">{event.title}</span>
                      </div>
                    ) : (
                      <div
                        key={event.id}
                        role={onEventClick ? "button" : undefined}
                        tabIndex={onEventClick ? 0 : undefined}
                        className={cn("ui-rescol-row flex items-center gap-[9px] p-[calc(8px_*_var(--density))_9px] rounded-sm min-w-0 [transition:background_var(--dur-fast)] [.ui-rescol-row+&]:mt-[2px]", onEventClick && "cursor-pointer hover:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring")}
                        onClick={() => onEventClick?.(event)}
                        onKeyDown={(keyEvent) => {
                          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                            keyEvent.preventDefault();
                            onEventClick?.(event);
                          }
                        }}
                      >
                        {renderEvent ? (
                          renderEvent(event)
                        ) : (
                          <>
                            <span className="flex-none w-[42px] text-[12px] font-[650] text-text-2 tabular-nums [.ui-rescol-blocked_&]:text-red">{formatTime(event.start)}</span>
                            <span
                              className={cn("flex-none w-[8px] h-[8px] rounded-full bg-text-3", `${KLASSEN_TONE[String(event.tone ?? "neutral")] ?? ""}`)}
                              style={event.color ? { background: event.color } : undefined}
                            />
                            <span className="flex-1 min-w-0 flex flex-col text-[13px] font-[550] text-text overflow-hidden text-ellipsis whitespace-nowrap">
                              {event.title}
                              {event.subtitle && (
                                <span className="text-[11.5px] font-normal text-text-3">{event.subtitle}</span>
                              )}
                            </span>
                          </>
                        )}
                        {renderEventActions && (
                          <span
                            className="flex-none flex gap-[3px] opacity-[0] [transition:opacity_var(--dur-fast)] [.ui-rescol-row:hover_&]:opacity-[1] [.ui-rescol-row:focus-within_&]:opacity-[1]"
                            onClick={(clickEvent) => clickEvent.stopPropagation()}
                          >
                            {renderEventActions(event)}
                          </span>
                        )}
                      </div>
                    )
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
