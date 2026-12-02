"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Calendar, type CalendarProps } from "./calendar";
import { useControllableState } from "../lib/hooks";
import { useFieldProps } from "./field";
import {
  DEFAULT_LOCALE,
  type DateRange,
  formatDate,
  formatDateRange,
} from "../lib/date";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_DATEFIELD: Record<string, string> = {
  "sm": "h-[calc(34px_*_var(--density))] p-[0_9px_0_10px] text-[13px] rounded-xs",
  "lg": "h-[calc(48px_*_var(--density))] p-[0_13px_0_15px] text-md rounded-md",
  "icon": "flex-none text-text-3",
  "value": "flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
  "placeholder": "text-text-3",
  "invalid": "border-red focus-visible:border-red focus-visible:shadow-ring-red",
  "clear": "inline-grid place-items-center flex-none w-[20px] h-[20px] rounded-full text-text-3 [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text",
  "popover": "p-[12px]",
  "today": "border border-solid border-border-strong bg-surface rounded-xs py-[5px] px-[11px] text-[12.5px] font-semibold text-text cursor-pointer [transition:background_var(--dur-fast)] hover:bg-surface-hover",
};

const KLASSEN_DATEFIELD_2: Record<string, string> = {
  "sm": "h-[calc(34px_*_var(--density))] p-[0_9px_0_10px] text-[13px] rounded-xs",
  "lg": "h-[calc(48px_*_var(--density))] p-[0_13px_0_15px] text-md rounded-md",
  "icon": "flex-none text-text-3",
  "value": "flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
  "placeholder": "text-text-3",
  "invalid": "border-red focus-visible:border-red focus-visible:shadow-ring-red",
  "clear": "inline-grid place-items-center flex-none w-[20px] h-[20px] rounded-full text-text-3 [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text",
  "popover": "p-[12px]",
  "today": "border border-solid border-border-strong bg-surface rounded-xs py-[5px] px-[11px] text-[12.5px] font-semibold text-text cursor-pointer [transition:background_var(--dur-fast)] hover:bg-surface-hover",
};

type CalendarOptions = Pick<
  CalendarProps & { mode?: never },
  "min" | "max" | "disabled" | "weekStartsOn" | "showWeekNumbers" | "markers" | "locale"
>;

export interface DatePickerProps extends CalendarOptions {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  placeholder?: string;
  /** Opmaak van de getoonde datum. */
  format?: Intl.DateTimeFormatOptions;
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  disabledInput?: boolean;
  /** Toont een wisknop wanneer er een datum gekozen is. */
  clearable?: boolean;
  /** Knop "Vandaag" onderaan de kalender. */
  showToday?: boolean;
  id?: string;
  className?: string;
  "aria-describedby"?: string;
}

/** DatePicker — invoerveld met kalender in een popover. */
export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
    value,
    defaultValue = null,
    onValueChange,
    placeholder = "Kies een datum",
    format = { day: "2-digit", month: "long", year: "numeric" },
    size = "md",
    invalid,
    disabledInput,
    clearable,
    showToday = true,
    locale = DEFAULT_LOCALE,
    className,
    id,
    ...calendarOptions
  },
  ref
) {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = useControllableState<Date | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const field = useFieldProps({ id, disabled: disabledInput, invalid }) as {
    id?: string;
    disabled?: boolean;
    invalid?: boolean;
    "aria-describedby"?: string;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          id={field.id}
          disabled={field.disabled}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field["aria-describedby"]}
          data-state={open ? "open" : "closed"}
          className={cn(
            "flex items-center gap-[9px] w-full h-[calc(42px_*_var(--density))] p-[0_11px_0_13px] bg-surface text-text border border-solid border-border-strong rounded-sm text-base text-left cursor-pointer [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:border-text-3 focus-visible:outline-none focus-visible:border-accent focus-visible:shadow-ring data-[state=open]:border-accent data-[state=open]:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed",
            `${KLASSEN_DATEFIELD[String(size)] ?? ""}`,
            field.invalid && "border-red focus-visible:border-red focus-visible:shadow-ring-red",
            className
          )}
        >
          <Icon name="calendar" size={16} className="flex-none text-text-3" />
          <span className={cn("flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap", !date && "text-text-3")}>
            {date ? formatDate(date, format, locale) : placeholder}
          </span>
          {clearable && date && !field.disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Datum wissen"
              className="inline-grid place-items-center flex-none w-[20px] h-[20px] rounded-full text-text-3 [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text"
              onClick={(event) => {
                event.stopPropagation();
                setDate(null);
              }}
            >
              <Icon name="x" size={14} />
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" flush className="p-[12px]">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date ?? undefined}
          locale={locale}
          onSelect={(next) => {
            setDate(next);
            if (next) setOpen(false);
          }}
          footer={
            showToday ? (
              <button
                type="button"
                className="border border-solid border-border-strong bg-surface rounded-xs py-[5px] px-[11px] text-[12.5px] font-semibold text-text cursor-pointer [transition:background_var(--dur-fast)] hover:bg-surface-hover"
                onClick={() => {
                  setDate(new Date());
                  setOpen(false);
                }}
              >
                Vandaag
              </button>
            ) : undefined
          }
          {...calendarOptions}
        />
      </PopoverContent>
    </Popover>
  );
});

export interface DateRangePickerProps extends CalendarOptions {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (range: DateRange) => void;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
  disabledInput?: boolean;
  clearable?: boolean;
  /** Aantal maanden naast elkaar in de popover. */
  numberOfMonths?: number;
  /** Snelkeuzes links van de kalender, bv. "Deze week". */
  presets?: Array<{ label: string; range: DateRange }>;
  id?: string;
  className?: string;
}

/** DateRangePicker — periode kiezen (van – tot) in één popover. */
export const DateRangePicker = React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value,
      defaultValue = null,
      onValueChange,
      placeholder = "Kies een periode",
      size = "md",
      invalid,
      disabledInput,
      clearable,
      numberOfMonths = 2,
      presets,
      locale = DEFAULT_LOCALE,
      className,
      id,
      ...calendarOptions
    },
    ref
  ) {
    const [open, setOpen] = React.useState(false);
    const [range, setRange] = useControllableState<DateRange | null>({
      value,
      defaultValue,
      onChange: (next) => onValueChange?.(next ?? {}),
    });

    const label = range?.from ? formatDateRange(range, locale) : placeholder;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            ref={ref}
            type="button"
            id={id}
            disabled={disabledInput}
            aria-invalid={invalid || undefined}
            data-state={open ? "open" : "closed"}
            className={cn(
              "flex items-center gap-[9px] w-full h-[calc(42px_*_var(--density))] p-[0_11px_0_13px] bg-surface text-text border border-solid border-border-strong rounded-sm text-base text-left cursor-pointer [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:border-text-3 focus-visible:outline-none focus-visible:border-accent focus-visible:shadow-ring data-[state=open]:border-accent data-[state=open]:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed",
              `${KLASSEN_DATEFIELD_2[String(size)] ?? ""}`,
              invalid && "border-red focus-visible:border-red focus-visible:shadow-ring-red",
              className
            )}
          >
            <Icon name="calendar" size={16} className="flex-none text-text-3" />
            <span className={cn("flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap", !range?.from && "text-text-3")}>
              {label}
            </span>
            {clearable && range?.from && !disabledInput && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Periode wissen"
                className="inline-grid place-items-center flex-none w-[20px] h-[20px] rounded-full text-text-3 [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text"
                onClick={(event) => {
                  event.stopPropagation();
                  setRange({});
                }}
              >
                <Icon name="x" size={14} />
              </span>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent align="start" flush className="p-[12px]">
          <div className="flex gap-[14px] max-[640px]:flex-col">
            {presets && presets.length > 0 && (
              <div className="flex flex-col gap-[3px] pr-[14px] border-r border-solid border-r-border min-w-[132px] max-[640px]:flex-row max-[640px]:flex-wrap max-[640px]:min-w-0 max-[640px]:pr-0 max-[640px]:pb-[10px] max-[640px]:border-r-0 max-[640px]:border-b max-[640px]:border-solid max-[640px]:border-b-border">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    className="border-0 bg-transparent rounded-xs py-[7px] px-[10px] text-left text-[13px] font-[550] text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
                    onClick={() => {
                      setRange(preset.range);
                      setOpen(false);
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
            <Calendar
              mode="range"
              selected={range}
              numberOfMonths={numberOfMonths}
              defaultMonth={range?.from ?? undefined}
              locale={locale}
              onSelect={(next) => {
                setRange(next);
                if (next.from && next.to) setOpen(false);
              }}
              {...calendarOptions}
            />
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);
