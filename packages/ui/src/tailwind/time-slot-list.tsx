"use client";
import * as React from "react";
import { cn } from "./tw";
import { formatTime } from "../lib/date";
import { type ScheduleEvent, type ScheduleResource, groupByStart } from "../lib/schedule";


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

export interface TimeSlotListProps extends React.HTMLAttributes<HTMLDivElement> {
  events: ScheduleEvent[];
  /** Resources voor kleur, avatar en het label rechts op een kaart. */
  resources?: ScheduleResource[];
  /** Toont de naam van de resource als tag op elke kaart. */
  showResource?: boolean;
  /** Aantal kolommen waarin de kaarten van één tijdslot worden gelegd. */
  minCardWidth?: number;
  emptyLabel?: React.ReactNode;
  onEventClick?: (event: ScheduleEvent) => void;
  /** Eigen inhoud voor een kaart. */
  renderEvent?: (event: ScheduleEvent, resource?: ScheduleResource) => React.ReactNode;
  /** Extra tekst of knoppen rechtsonder op een kaart. */
  renderEventMeta?: (event: ScheduleEvent) => React.ReactNode;
}

/**
 * TimeSlotList — de dag als verticale tijdlijn: per tijdstip één regel, met
 * daarnaast een kaartje voor elke afspraak op dat moment. Leest als een
 * dagoverzicht en werkt goed op smalle schermen.
 */
export const TimeSlotList = React.forwardRef<HTMLDivElement, TimeSlotListProps>(
  function TimeSlotList(
    {
      events,
      resources,
      showResource = true,
      minCardWidth = 230,
      emptyLabel = "Niets gepland",
      onEventClick,
      renderEvent,
      renderEventMeta,
      className,
      ...rest
    },
    ref
  ) {
    const byKey = React.useMemo(() => {
      const map = new Map<string, ScheduleResource>();
      for (const resource of resources ?? []) map.set(resource.key, resource);
      return map;
    }, [resources]);

    const slots = React.useMemo(() => groupByStart(events), [events]);

    if (slots.length === 0) {
      return (
        <div ref={ref} className={cn("flex flex-col min-w-0", className)} {...rest}>
          <div className="py-[40px] px-[16px] text-center text-[13px] text-text-3 [font-style:italic]">{emptyLabel}</div>
        </div>
      );
    }

    return (
      <div ref={ref} className={cn("flex flex-col min-w-0", className)} {...rest}>
        {slots.map((slot) => (
          <div className="ui-slot flex items-start gap-[14px] py-[10px] px-0 [.ui-slot+&]:border-t [.ui-slot+&]:border-dashed [.ui-slot+&]:border-t-border max-[560px]:gap-[10px]" key={slot.start}>
            <div className="flex-none w-[62px] pt-[8px] flex justify-end max-[560px]:w-[46px]">
              <span className="text-[13px] font-bold text-text-2 tabular-nums">{formatTime(slot.start)}</span>
            </div>

            <div
              className="flex-1 min-w-0 grid gap-[8px]"
              style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${minCardWidth}px, 1fr))` }}
            >
              {slot.events.map((event) => {
                const resource = byKey.get(event.resource);
                const color = event.color ?? resource?.color;
                const tone = event.tone ?? "accent";

                return (
                  <div
                    key={event.id}
                    role={onEventClick && !event.blocked ? "button" : undefined}
                    tabIndex={onEventClick && !event.blocked ? 0 : undefined}
                    className={cn("[--lui-event-color:var(--accent)] flex items-center gap-[10px] min-w-0 py-[9px] px-[12px] bg-surface border border-border border-l-[3px] border-solid border-l-[color:var(--lui-event-color)] rounded-md [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast),_background_var(--dur-fast)] [&[role='button']]:cursor-pointer [&[role='button']:hover]:shadow-sm [&[role='button']:hover]:border-border-strong [&[role='button']:focus-visible]:outline-none [&[role='button']:focus-visible]:shadow-ring", event.blocked && "ui-slot-card-blocked [--lui-event-color:var(--red)] [background-image:repeating-linear-gradient(_-45deg,_var(--red-tint)_0,_var(--red-tint)_4px,_var(--surface)_4px,_var(--surface)_9px_)]")}
                    style={color ? ({ ["--lui-event-color" as string]: color } as React.CSSProperties) : undefined}
                    onClick={() => !event.blocked && onEventClick?.(event)}
                    onKeyDown={(keyEvent) => {
                      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                        keyEvent.preventDefault();
                        if (!event.blocked) onEventClick?.(event);
                      }
                    }}
                  >
                    {renderEvent ? (
                      renderEvent(event, resource)
                    ) : (
                      <>
                        {resource?.media && <span className="flex-none flex">{resource.media}</span>}
                        <span className="flex-1 min-w-0 flex flex-col gap-[2px]">
                          <span className="text-[13.5px] font-[650] text-text overflow-hidden text-ellipsis whitespace-nowrap [.ui-slot-card-blocked_&]:text-red">{event.title}</span>
                          <span className="flex items-center gap-[6px] text-[11.5px] text-text-3">
                            {!event.blocked && (
                              <span className={cn("w-[7px] h-[7px] rounded-full flex-none", `${KLASSEN_TONE[String(tone)] ?? ""}`)} aria-hidden="true" />
                            )}
                            {event.subtitle ?? `${event.end - event.start} min`}
                            {renderEventMeta?.(event)}
                          </span>
                        </span>
                        {showResource && resource && (
                          <span
                            className="flex-none py-[3px] px-[9px] rounded-full bg-surface-3 text-text-2 text-[11px] font-[650] whitespace-nowrap"
                            style={
                              resource.color
                                ? {
                                    background: `color-mix(in srgb, ${resource.color} 14%, transparent)`,
                                    color: resource.color,
                                  }
                                : undefined
                            }
                          >
                            {resource.label}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }
);
