"use client";
import * as React from "react";
import { cn } from "./tw";
import { useMounted } from "../lib/hooks";
import { formatTime } from "../lib/date";
import {
  type ScheduleEvent,
  type ScheduleResource,
  countBookable,
  groupByResource,
  nowMinutes,
} from "../lib/schedule";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SWIM_APPT: Record<string, string> = {
  "time": "text-[10px] font-bold text-[color:var(--lui-event-color)] tabular-nums leading-[1.2]",
  "title": "text-[11.5px] font-semibold text-text leading-[1.25] overflow-hidden text-ellipsis whitespace-nowrap [.ui-swim-appt-blocked_&]:text-red",
  "accent": "[--lui-event-color:var(--accent)]",
  "green": "[--lui-event-color:var(--green)]",
  "amber": "[--lui-event-color:var(--amber)]",
  "red": "[--lui-event-color:var(--red)]",
  "blue": "[--lui-event-color:var(--blue)]",
  "violet": "[--lui-event-color:var(--violet)]",
  "neutral": "[--lui-event-color:var(--text-3)]",
  "blocked": "ui-swim-appt-blocked [--lui-event-color:var(--red)] cursor-default [background-image:repeating-linear-gradient(_-45deg,_var(--red-tint)_0,_var(--red-tint)_4px,_var(--surface)_4px,_var(--surface)_9px_)] hover:shadow-none",
};

export interface SwimlanesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rijen: artsen, kamers, machines … */
  resources: ScheduleResource[];
  events: ScheduleEvent[];
  /** Eerste zichtbare uur. */
  startHour?: number;
  /** Laatste zichtbare uur. */
  endHour?: number;
  /** Breedte van één minuut in pixels. */
  pxPerMinute?: number;
  /** Hoogte van een baan. */
  laneHeight?: number;
  /** Breedte van de vaste kolom links. */
  labelWidth?: number;
  /** Verticale lijn op de huidige tijd. */
  nowIndicator?: boolean;
  /** Voor tests: vaste "nu"-tijd in minuten. */
  now?: number;
  emptyLabel?: React.ReactNode;
  countLabel?: string;
  onEventClick?: (event: ScheduleEvent) => void;
  /** Klik op een leeg stuk van een baan. */
  onSlotClick?: (resource: string, start: number) => void;
  /** Rooster waarop een klik vastklikt, in minuten. */
  step?: number;
  renderEvent?: (event: ScheduleEvent) => React.ReactNode;
}

/**
 * Swimlanes — de agenda op zijn kant: één baan per resource, tijd loopt van
 * links naar rechts. Handig om in één oogopslag gaten en overlappingen tussen
 * mensen of ruimtes te zien.
 */
export const Swimlanes = React.forwardRef<HTMLDivElement, SwimlanesProps>(function Swimlanes(
  {
    resources,
    events,
    startHour = 8,
    endHour = 18,
    pxPerMinute = 2.4,
    laneHeight = 54,
    labelWidth = 180,
    nowIndicator = true,
    now,
    emptyLabel = "— vrij —",
    countLabel = "afspraken",
    onEventClick,
    onSlotClick,
    step = 15,
    renderEvent,
    className,
    style,
    ...rest
  },
  ref
) {
  const dayStart = startHour * 60;
  const dayEnd = endHour * 60;
  const trackWidth = (dayEnd - dayStart) * pxPerMinute;
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index);

  const [clock, setClock] = React.useState<number>(() => now ?? nowMinutes());
  React.useEffect(() => {
    if (now != null || !nowIndicator) return;
    const timer = window.setInterval(() => setClock(nowMinutes()), 60_000);
    return () => window.clearInterval(timer);
  }, [now, nowIndicator]);
  // Zonder vaste now-prop kent de server de klok van de bezoeker niet; de
  // lijn verschijnt daarom pas na de eerste render in de browser.
  const gemonteerd = useMounted();
  const toonNu = now != null || gemonteerd;
  const currentMinutes = now ?? clock;

  const byResource = React.useMemo(() => groupByResource(events, resources), [events, resources]);

  return (
    <div
      ref={ref}
      className={cn("[--lui-swim-label:180px] [--lui-swim-lane:54px] bg-surface border border-solid border-border rounded-lg shadow-sm overflow-hidden", className)}
      style={
        {
          ...style,
          ["--lui-swim-label" as string]: `${labelWidth}px`,
          ["--lui-swim-lane" as string]: `${laneHeight}px`,
          ["--lui-swim-hour" as string]: `${60 * pxPerMinute}px`,
        } as React.CSSProperties
      }
      {...rest}
    >
      <div className="overflow-auto [-webkit-overflow-scrolling:touch]">
        <div className="min-w-full" style={{ width: labelWidth + trackWidth }}>
          {/* Tijdas */}
          <div className="flex sticky top-0 z-[3] bg-surface-2 border-b border-solid border-b-border h-[30px]">
            <div className="w-[var(--lui-swim-label)] flex-none border-r border-solid border-r-border sticky left-0 z-[1] bg-surface-2" />
            <div className="relative flex-none" style={{ width: trackWidth }}>
              {hours.map((hour) => (
                <span
                  key={hour}
                  className="absolute top-[8px] text-[10.5px] font-[650] text-text-3 tabular-nums whitespace-nowrap pl-[5px] border-l border-solid border-l-border leading-[1.2]"
                  style={{ left: (hour * 60 - dayStart) * pxPerMinute }}
                >
                  {formatTime(hour * 60)}
                </span>
              ))}
            </div>
          </div>

          {/* Banen */}
          {resources.map((resource) => {
            const list = byResource.get(resource.key) ?? [];

            return (
              <div className="ui-swim-lane flex items-stretch min-h-[var(--lui-swim-lane)] border-b border-solid border-b-border last:border-b-0" key={resource.key} data-today={resource.today ? "" : undefined}>
                <div className="w-[var(--lui-swim-label)] flex-none flex items-center gap-[9px] py-[8px] px-[12px] border-r border-solid border-r-border sticky left-0 z-[2] bg-surface [.ui-swim-lane[data-today]_&]:bg-accent-tint">
                  {resource.media && <span className="flex-none flex">{resource.media}</span>}
                  <span className="flex flex-col min-w-0">
                    <span className="text-[12.5px] font-[650] text-text overflow-hidden text-ellipsis whitespace-nowrap">{resource.label}</span>
                    <span className="text-[11px] text-text-3">
                      {resource.sublabel ?? `${countBookable(list)} ${countLabel}`}
                    </span>
                  </span>
                </div>

                <div className="relative flex-none min-h-[var(--lui-swim-lane)]" style={{ width: trackWidth }}>
                  <div className="absolute inset-0 pointer-events-none [background-image:repeating-linear-gradient(_to_right,_var(--border)_0,_var(--border)_1px,_transparent_1px,_transparent_var(--lui-swim-hour,_144px)_)] opacity-[.5]" aria-hidden="true" />

                  {resource.blocked && (
                    <div className="absolute inset-0 grid place-items-center [background-image:repeating-linear-gradient(_-45deg,_var(--surface-2)_0,_var(--surface-2)_5px,_var(--surface-3)_5px,_var(--surface-3)_10px_)]">
                      {resource.blockedLabel && (
                        <span className="text-[10.5px] font-[650] uppercase tracking-[.05em] text-text-3 bg-surface border border-solid border-border rounded-full py-[2px] px-[9px]">{resource.blockedLabel}</span>
                      )}
                    </div>
                  )}

                  {onSlotClick && !resource.blocked && (
                    <button
                      type="button"
                      className="absolute inset-0 w-full h-full border-0 bg-transparent p-0 [cursor:copy] hover:bg-[color:color-mix(in_srgb,_var(--accent)_5%,_transparent)] focus-visible:outline-none focus-visible:shadow-[inset_var(--ring)]"
                      aria-label={`Nieuw item bij ${String(resource.label)}`}
                      onClick={(clickEvent) => {
                        const rect = clickEvent.currentTarget.getBoundingClientRect();
                        const minutes = dayStart + (clickEvent.clientX - rect.left) / pxPerMinute;
                        onSlotClick(resource.key, Math.round(minutes / step) * step);
                      }}
                    />
                  )}

                  {list.length === 0 && !resource.blocked && (
                    <span className="absolute left-[14px] top-[50%] [transform:translateY(-50%)] text-[12px] text-text-3 [font-style:italic] pointer-events-none">{emptyLabel}</span>
                  )}

                  {list.map((event) => {
                    const left = (Math.max(event.start, dayStart) - dayStart) * pxPerMinute;
                    const width = Math.max(
                      (Math.min(event.end, dayEnd) - Math.max(event.start, dayStart)) * pxPerMinute - 3,
                      26
                    );
                    const tone = event.tone ?? "accent";

                    return (
                      <div
                        key={event.id}
                        role={onEventClick && !event.blocked ? "button" : undefined}
                        tabIndex={onEventClick && !event.blocked ? 0 : undefined}
                        className={cn(
                          "[--lui-event-color:var(--accent)] absolute top-[7px] bottom-[7px] flex flex-col justify-center gap-[1px] py-[4px] px-[8px] overflow-hidden rounded-xs border border-[color:color-mix(in_srgb,_var(--lui-event-color)_32%,_transparent)] border-l-[3px] border-solid border-l-[color:var(--lui-event-color)] bg-[color:color-mix(in_srgb,_var(--lui-event-color)_13%,_var(--surface))] cursor-pointer z-[1] [transition:box-shadow_var(--dur-fast),_transform_var(--dur-fast)] hover:shadow-md hover:z-[2] focus-visible:outline-none focus-visible:shadow-ring focus-visible:z-[3]",
                          event.blocked ? "ui-swim-appt-blocked [--lui-event-color:var(--red)] cursor-default [background-image:repeating-linear-gradient(_-45deg,_var(--red-tint)_0,_var(--red-tint)_4px,_var(--surface)_4px,_var(--surface)_9px_)] hover:shadow-none" : `${KLASSEN_SWIM_APPT[String(tone)] ?? ""}`
                        )}
                        style={{
                          left,
                          width,
                          ...(event.color
                            ? ({ ["--lui-event-color" as string]: event.color } as React.CSSProperties)
                            : {}),
                        }}
                        title={`${formatTime(event.start)} – ${formatTime(event.end)}`}
                        onClick={() => !event.blocked && onEventClick?.(event)}
                        onKeyDown={(keyEvent) => {
                          if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                            keyEvent.preventDefault();
                            if (!event.blocked) onEventClick?.(event);
                          }
                        }}
                      >
                        {renderEvent ? (
                          renderEvent(event)
                        ) : (
                          <>
                            <span className="text-[10px] font-bold text-[color:var(--lui-event-color)] tabular-nums leading-[1.2]">{formatTime(event.start)}</span>
                            <span className="text-[11.5px] font-semibold text-text leading-[1.25] overflow-hidden text-ellipsis whitespace-nowrap [.ui-swim-appt-blocked_&]:text-red">{event.title}</span>
                          </>
                        )}
                      </div>
                    );
                  })}

                  {nowIndicator && toonNu && currentMinutes >= dayStart && currentMinutes <= dayEnd && (
                    <div
                      className="absolute top-0 bottom-0 w-[2px] bg-red z-[3] pointer-events-none before:content-[''] before:absolute before:top-[-3px] before:left-[-3px] before:w-[8px] before:h-[8px] before:rounded-full before:bg-red [.ui-swim-lane+.ui-swim-lane_&]:before:hidden"
                      style={{ left: (currentMinutes - dayStart) * pxPerMinute }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
