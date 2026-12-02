"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import {
  DEFAULT_LOCALE,
  type DateRange,
  addDays,
  addMonths,
  clampDate,
  endOfWeek,
  formatDate,
  getISOWeek,
  getMonthGrid,
  isAfterDay,
  isBeforeDay,
  isSameDay,
  isSameMonth,
  isToday,
  isWeekend,
  isWithin,
  monthName,
  startOfDay,
  startOfMonth,
  startOfWeek,
  weekdayNames,
} from "../lib/date";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_CALENDAR: Record<string, string> = {
  "sm": "[--lui-day:30px]",
  "months": "flex gap-[26px] max-[560px]:flex-col max-[560px]:gap-[18px]",
  "month": "flex flex-col gap-[8px]",
  "header": "flex items-center gap-[6px] p-[2px_2px_4px]",
  "title": "flex-1 text-center text-[13.5px] font-[650] text-text tracking-[-0.01em] [text-transform:capitalize]",
  "nav": "grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border border-solid border-transparent bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.35] disabled:cursor-not-allowed",
  "nav-spacer": "w-[28px] h-[28px] flex-none",
  "grid": "grid grid-cols-[repeat(7,_var(--lui-day))] gap-[2px]",
  "grid-weeks": "grid-cols-[26px_repeat(7,_var(--lui-day))]",
  "weekday": "grid place-items-center h-[26px] text-[11px] font-[650] text-text-3 lowercase",
  "weekhead": "grid place-items-center h-[26px] text-[11px] font-[650] text-text-3 lowercase",
  "weeknumber": "grid place-items-center h-[var(--lui-day)] text-[10.5px] font-semibold text-text-3 font-mono",
  "day-empty": "w-[var(--lui-day)] h-[var(--lui-day)]",
  "day": "ui-calendar-day relative w-[var(--lui-day)] h-[var(--lui-day)] grid place-items-center border border-solid border-transparent bg-transparent rounded-sm text-[13px] font-[550] text-text cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 focus-visible:outline-none focus-visible:shadow-ring focus-visible:z-[1] disabled:text-text-3 disabled:opacity-[.4] disabled:cursor-not-allowed data-[outside]:text-text-3 [&[data-weekend]:not([data-selected])]:text-text-2 [&[data-today]:not([data-selected])]:border-accent-border [&[data-today]:not([data-selected])]:text-accent-active [&[data-today]:not([data-selected])]:font-[650] data-[in-range]:bg-accent-tint data-[in-range]:rounded-none data-[in-range]:text-accent-active data-[range-start]:rounded-[var(--r-sm)_0_0_var(--r-sm)] data-[range-end]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [&[data-range-start][data-range-end]]:rounded-sm data-[selected]:bg-accent data-[selected]:border-accent data-[selected]:text-accent-fg data-[selected]:font-[650] [&[data-selected]:hover]:bg-accent-hover",
  "marker": "absolute bottom-[4px] left-[50%] [transform:translateX(-50%)] w-[4px] h-[4px] rounded-full bg-accent [.ui-calendar-day[data-selected]_&]:bg-accent-fg",
  "footer": "flex items-center gap-[8px] flex-wrap mt-[10px] pt-[10px] border-t border-solid border-t-border",
};

export type CalendarMode = "single" | "range" | "multiple";

/**
 * De props die elke modus deelt. Geëxporteerd omdat de props-tabel in de docs
 * uit `export interface` gelezen wordt: `CalendarProps` zelf is een doorsnede
 * met een union en komt daar dus niet in terecht.
 */
export interface CalendarBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Zichtbare maand (controlled). */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** 0 = zondag, 1 = maandag (standaard). */
  weekStartsOn?: 0 | 1;
  /** Aantal maanden naast elkaar. */
  numberOfMonths?: number;
  min?: Date;
  max?: Date;
  /** Extra dagen uitschakelen, bv. feestdagen of weekends. */
  disabled?: (date: Date) => boolean;
  /** Toont de ISO-weeknummers in een extra kolom. */
  showWeekNumbers?: boolean;
  /** Verbergt de dagen van de vorige/volgende maand. */
  hideOutsideDays?: boolean;
  /** Klein bolletje onder een dag, bv. "er staat iets gepland". */
  markers?: (date: Date) => boolean;
  locale?: string;
  /** Inhoud onderaan de kalender, bv. knoppen. */
  footer?: React.ReactNode;
  size?: "sm" | "md";
}

/** Eén datum kiezen (de standaard). */
export interface CalendarSingleProps {
  mode?: "single";
  selected?: Date | null;
  onSelect?: (date: Date | null) => void;
}

/** Een periode kiezen: eerste klik zet `from`, tweede `to`. */
export interface CalendarRangeProps {
  mode: "range";
  selected?: DateRange | null;
  onSelect?: (range: DateRange) => void;
}

/** Losse dagen aan- en uitvinken. */
export interface CalendarMultipleProps {
  mode: "multiple";
  selected?: Date[];
  onSelect?: (dates: Date[]) => void;
}

export type CalendarProps = CalendarBaseProps &
  (CalendarSingleProps | CalendarRangeProps | CalendarMultipleProps);

/**
 * Calendar — maandkalender met enkelvoudige, bereik- en meervoudige selectie.
 * Volledig zelf geschreven: geen react-day-picker, geen date-bibliotheek.
 */
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
  const {
    month,
    defaultMonth,
    onMonthChange,
    weekStartsOn = 1,
    numberOfMonths = 1,
    min,
    max,
    disabled,
    showWeekNumbers,
    hideOutsideDays,
    markers,
    locale = DEFAULT_LOCALE,
    footer,
    size = "md",
    className,
    mode = "single",
    selected,
    onSelect,
    ...rest
  } = props as CalendarBaseProps & {
    mode?: CalendarMode;
    selected?: Date | Date[] | DateRange | null;
    onSelect?: (value: never) => void;
  };

  const anchor = React.useMemo(() => firstSelected(mode, selected) ?? new Date(), [mode, selected]);
  const [internalMonth, setInternalMonth] = React.useState<Date>(() =>
    startOfMonth(defaultMonth ?? anchor)
  );
  const visibleMonth = month ? startOfMonth(month) : internalMonth;

  const [focused, setFocused] = React.useState<Date | null>(null);
  const [hovered, setHovered] = React.useState<Date | null>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);

  const setMonth = (next: Date) => {
    const value = startOfMonth(next);
    if (!month) setInternalMonth(value);
    onMonthChange?.(value);
  };

  const isDisabled = React.useCallback(
    (date: Date) => {
      if (min && isBeforeDay(date, min)) return true;
      if (max && isAfterDay(date, max)) return true;
      return Boolean(disabled?.(date));
    },
    [min, max, disabled]
  );

  const pick = (date: Date) => {
    if (isDisabled(date)) return;
    const day = startOfDay(date);

    if (mode === "range") {
      const current = (selected ?? {}) as DateRange;
      const next: DateRange =
        !current.from || (current.from && current.to)
          ? { from: day, to: undefined }
          : isBeforeDay(day, current.from)
            ? { from: day, to: current.from }
            : { from: current.from, to: day };
      (onSelect as unknown as (value: DateRange) => void)?.(next);
      return;
    }

    if (mode === "multiple") {
      const current = ((selected as Date[]) ?? []).slice();
      const index = current.findIndex((entry) => isSameDay(entry, day));
      if (index === -1) current.push(day);
      else current.splice(index, 1);
      (onSelect as unknown as (value: Date[]) => void)?.(current);
      return;
    }

    const current = selected as Date | null | undefined;
    (onSelect as unknown as (value: Date | null) => void)?.(
      current && isSameDay(current, day) ? null : day
    );
  };

  const moveFocus = (base: Date, next: Date) => {
    const target = clampDate(next, min, max);
    setFocused(target);
    if (!isSameMonth(target, visibleMonth) && !isWithinVisible(target, visibleMonth, numberOfMonths)) {
      setMonth(startOfMonth(target));
    }
    window.setTimeout(() => {
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(target)}"]`)
        ?.focus({ preventScroll: true });
    }, 0);
    return base;
  };

  const onKeyDown = (event: React.KeyboardEvent, date: Date) => {
    const keys: Record<string, () => Date> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => startOfWeek(date, weekStartsOn),
      End: () => endOfWeek(date, weekStartsOn),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    };

    const handler = keys[event.key];
    if (handler) {
      event.preventDefault();
      moveFocus(date, handler());
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(date);
    }
  };

  const months = Array.from({ length: Math.max(1, numberOfMonths) }, (_, index) =>
    addMonths(visibleMonth, index)
  );
  const weekdays = weekdayNames(weekStartsOn, "short", locale);

  const canGoBack = !min || isBeforeDay(startOfMonth(visibleMonth), min) === false;
  const canGoForward =
    !max || isAfterDay(startOfMonth(addMonths(visibleMonth, months.length)), max) === false;

  return (
    <div
      ref={ref}
      className={cn("[--lui-day:36px] inline-flex flex-col bg-surface text-text select-none", `${KLASSEN_CALENDAR[String(size)] ?? ""}`, className)}
      role="group"
      aria-label="Kalender"
      {...rest}
    >
      <div className="flex gap-[26px] max-[560px]:flex-col max-[560px]:gap-[18px]" ref={gridRef}>
        {months.map((current, monthIndex) => (
          <div className="flex flex-col gap-[8px]" key={current.toISOString()}>
            <div className="flex items-center gap-[6px] p-[2px_2px_4px]">
              {monthIndex === 0 ? (
                <button
                  type="button"
                  className="grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border border-solid border-transparent bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.35] disabled:cursor-not-allowed"
                  aria-label="Vorige maand"
                  disabled={!canGoBack}
                  onClick={() => setMonth(addMonths(visibleMonth, -1))}
                >
                  <Icon name="chevronLeft" size={16} />
                </button>
              ) : (
                <span className="w-[28px] h-[28px] flex-none" />
              )}

              <div className="flex-1 text-center text-[13.5px] font-[650] text-text tracking-[-0.01em] [text-transform:capitalize]" aria-live="polite">
                {monthName(current, locale)}
              </div>

              {monthIndex === months.length - 1 ? (
                <button
                  type="button"
                  className="grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border border-solid border-transparent bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.35] disabled:cursor-not-allowed"
                  aria-label="Volgende maand"
                  disabled={!canGoForward}
                  onClick={() => setMonth(addMonths(visibleMonth, 1))}
                >
                  <Icon name="chevronRight" size={16} />
                </button>
              ) : (
                <span className="w-[28px] h-[28px] flex-none" />
              )}
            </div>

            <div
              className={cn("grid grid-cols-[repeat(7,_var(--lui-day))] gap-[2px]", showWeekNumbers && "grid-cols-[26px_repeat(7,_var(--lui-day))]")}
              role="grid"
            >
              {showWeekNumbers && <div className="grid place-items-center h-[26px] text-[11px] font-[650] text-text-3 lowercase" aria-hidden="true" />}
              {weekdays.map((day) => (
                <div className="grid place-items-center h-[26px] text-[11px] font-[650] text-text-3 lowercase" key={day} role="columnheader" aria-label={day}>
                  {day}
                </div>
              ))}

              {chunk(getMonthGrid(current, weekStartsOn), 7).map((week) => (
                <React.Fragment key={week[0].toISOString()}>
                  {showWeekNumbers && (
                    <div className="grid place-items-center h-[var(--lui-day)] text-[10.5px] font-semibold text-text-3 font-mono" aria-hidden="true">
                      {getISOWeek(week[0])}
                    </div>
                  )}
                  {week.map((date) => {
                    const outside = !isSameMonth(date, current);
                    if (outside && hideOutsideDays) {
                      return <div className="w-[var(--lui-day)] h-[var(--lui-day)]" key={dayKey(date)} />;
                    }

                    const state = dayState(mode, selected, date, hovered);
                    const dayDisabled = isDisabled(date);
                    const isFocusTarget = focused
                      ? isSameDay(focused, date)
                      : state.selected || (!hasSelection(mode, selected) && isToday(date));

                    return (
                      <button
                        key={dayKey(date)}
                        type="button"
                        role="gridcell"
                        data-day={dayKey(date)}
                        tabIndex={isFocusTarget ? 0 : -1}
                        disabled={dayDisabled}
                        aria-selected={state.selected}
                        aria-current={isToday(date) ? "date" : undefined}
                        aria-label={formatDate(date, { dateStyle: "full" }, locale)}
                        data-outside={outside ? "" : undefined}
                        data-today={isToday(date) ? "" : undefined}
                        data-weekend={isWeekend(date) ? "" : undefined}
                        data-selected={state.selected ? "" : undefined}
                        data-range-start={state.rangeStart ? "" : undefined}
                        data-range-end={state.rangeEnd ? "" : undefined}
                        data-in-range={state.inRange ? "" : undefined}
                        className="ui-calendar-day relative w-[var(--lui-day)] h-[var(--lui-day)] grid place-items-center border border-solid border-transparent bg-transparent rounded-sm text-[13px] font-[550] text-text cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 focus-visible:outline-none focus-visible:shadow-ring focus-visible:z-[1] disabled:text-text-3 disabled:opacity-[.4] disabled:cursor-not-allowed data-[outside]:text-text-3 [&[data-weekend]:not([data-selected])]:text-text-2 [&[data-today]:not([data-selected])]:border-accent-border [&[data-today]:not([data-selected])]:text-accent-active [&[data-today]:not([data-selected])]:font-[650] data-[in-range]:bg-accent-tint data-[in-range]:rounded-none data-[in-range]:text-accent-active data-[range-start]:rounded-[var(--r-sm)_0_0_var(--r-sm)] data-[range-end]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [&[data-range-start][data-range-end]]:rounded-sm data-[selected]:bg-accent data-[selected]:border-accent data-[selected]:text-accent-fg data-[selected]:font-[650] [&[data-selected]:hover]:bg-accent-hover"
                        onClick={() => pick(date)}
                        onFocus={() => setFocused(date)}
                        onMouseEnter={() => setHovered(date)}
                        onMouseLeave={() => setHovered(null)}
                        onKeyDown={(event) => onKeyDown(event, date)}
                      >
                        <span className="">{date.getDate()}</span>
                        {markers?.(date) && <span className="absolute bottom-[4px] left-[50%] [transform:translateX(-50%)] w-[4px] h-[4px] rounded-full bg-accent [.ui-calendar-day[data-selected]_&]:bg-accent-fg" />}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>

      {footer && <div className="flex items-center gap-[8px] flex-wrap mt-[10px] pt-[10px] border-t border-solid border-t-border">{footer}</div>}
    </div>
  );
});

/* ------------------------------------------------------------------ */
/* Hulpfuncties                                                        */
/* ------------------------------------------------------------------ */

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    result.push(items.slice(index, index + size));
  }
  return result;
}

function firstSelected(
  mode: CalendarMode,
  selected: Date | Date[] | DateRange | null | undefined
): Date | null {
  if (!selected) return null;
  if (mode === "range") return (selected as DateRange).from ?? null;
  if (mode === "multiple") return (selected as Date[])[0] ?? null;
  return selected as Date;
}

function hasSelection(
  mode: CalendarMode,
  selected: Date | Date[] | DateRange | null | undefined
): boolean {
  if (!selected) return false;
  if (mode === "range") return Boolean((selected as DateRange).from);
  if (mode === "multiple") return (selected as Date[]).length > 0;
  return true;
}

function isWithinVisible(date: Date, month: Date, count: number): boolean {
  for (let index = 0; index < count; index += 1) {
    if (isSameMonth(date, addMonths(month, index))) return true;
  }
  return false;
}

function dayState(
  mode: CalendarMode,
  selected: Date | Date[] | DateRange | null | undefined,
  date: Date,
  hovered: Date | null
) {
  if (mode === "range") {
    const range = (selected ?? {}) as DateRange;
    const to = range.to ?? (range.from && hovered ? hovered : undefined);
    const start = range.from && to && isBeforeDay(to, range.from) ? to : range.from;
    const end = range.from && to && isBeforeDay(to, range.from) ? range.from : to;

    return {
      selected: isSameDay(date, range.from) || isSameDay(date, range.to),
      rangeStart: isSameDay(date, start),
      rangeEnd: isSameDay(date, end),
      inRange: isWithin(date, start, end),
    };
  }

  if (mode === "multiple") {
    const dates = (selected as Date[]) ?? [];
    return {
      selected: dates.some((entry) => isSameDay(entry, date)),
      rangeStart: false,
      rangeEnd: false,
      inRange: false,
    };
  }

  return {
    selected: isSameDay(selected as Date | null | undefined, date),
    rangeStart: false,
    rangeEnd: false,
    inRange: false,
  };
}
