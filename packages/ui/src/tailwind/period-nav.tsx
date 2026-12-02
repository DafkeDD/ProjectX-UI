"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_PERIODNAV: Record<string, string> = {
  "boxed": "ui-periodnav-boxed bg-surface-3 p-[3px]",
  "btn": "grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border-0 bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [.ui-periodnav-boxed_&]:bg-surface [.ui-periodnav-boxed_&]:shadow-xs [&:hover:not(:disabled)]:text-text [&:hover:not(:disabled)]:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-periodnav-sm_&]:w-[24px] [.ui-periodnav-sm_&]:h-[24px]",
  "label": "py-0 px-[10px] text-[13px] font-[650] text-text whitespace-nowrap tabular-nums [.ui-periodnav-sm_&]:text-[12px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[8px]",
  "today": "ml-[4px] h-[28px] py-0 px-[11px] border border-solid border-border-strong bg-surface rounded-xs text-[12.5px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-periodnav-sm_&]:h-[24px] [.ui-periodnav-sm_&]:text-[11.5px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[9px]",
  "sm": "ui-periodnav-sm",
};

const KLASSEN_PERIODNAV_2: Record<string, string> = {
  "boxed": "ui-periodnav-boxed bg-surface-3 p-[3px]",
  "btn": "grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border-0 bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [.ui-periodnav-boxed_&]:bg-surface [.ui-periodnav-boxed_&]:shadow-xs [&:hover:not(:disabled)]:text-text [&:hover:not(:disabled)]:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-periodnav-sm_&]:w-[24px] [.ui-periodnav-sm_&]:h-[24px]",
  "label": "py-0 px-[10px] text-[13px] font-[650] text-text whitespace-nowrap tabular-nums [.ui-periodnav-sm_&]:text-[12px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[8px]",
  "today": "ml-[4px] h-[28px] py-0 px-[11px] border border-solid border-border-strong bg-surface rounded-xs text-[12.5px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-periodnav-sm_&]:h-[24px] [.ui-periodnav-sm_&]:text-[11.5px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[9px]",
  "sm": "ui-periodnav-sm",
};

export interface PeriodNavProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tekst tussen de pijlen, bv. "Week 12 · 16–20 mrt". */
  label: React.ReactNode;
  onPrevious?: () => void;
  onNext?: () => void;
  /** Toont een knop die terugspringt naar vandaag. */
  onToday?: () => void;
  todayLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  disablePrevious?: boolean;
  disableNext?: boolean;
  size?: "sm" | "md";
  /** "boxed" zet de pijlen in een grijs kader, zoals in de planningsbalk. */
  variant?: "plain" | "boxed";
}

/** PeriodNav — vorige/volgende door weken, maanden of elke andere periode. */
export const PeriodNav = React.forwardRef<HTMLDivElement, PeriodNavProps>(function PeriodNav(
  {
    label,
    onPrevious,
    onNext,
    onToday,
    todayLabel = "Vandaag",
    previousLabel = "Vorige periode",
    nextLabel = "Volgende periode",
    disablePrevious,
    disableNext,
    size = "md",
    variant = "boxed",
    className,
    ...rest
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("inline-flex items-center gap-[2px] rounded-sm", `${KLASSEN_PERIODNAV[String(variant)] ?? ""}`, `${KLASSEN_PERIODNAV_2[String(size)] ?? ""}`, className)}
      {...rest}
    >
      <button
        type="button"
        className="grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border-0 bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [.ui-periodnav-boxed_&]:bg-surface [.ui-periodnav-boxed_&]:shadow-xs [&:hover:not(:disabled)]:text-text [&:hover:not(:disabled)]:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-periodnav-sm_&]:w-[24px] [.ui-periodnav-sm_&]:h-[24px]"
        aria-label={previousLabel}
        disabled={disablePrevious}
        onClick={onPrevious}
      >
        <Icon name="chevronLeft" size={size === "sm" ? 14 : 16} />
      </button>

      <span className="py-0 px-[10px] text-[13px] font-[650] text-text whitespace-nowrap tabular-nums [.ui-periodnav-sm_&]:text-[12px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[8px]">{label}</span>

      <button
        type="button"
        className="grid place-items-center flex-none w-[28px] h-[28px] rounded-xs border-0 bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [.ui-periodnav-boxed_&]:bg-surface [.ui-periodnav-boxed_&]:shadow-xs [&:hover:not(:disabled)]:text-text [&:hover:not(:disabled)]:bg-surface-hover focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-periodnav-sm_&]:w-[24px] [.ui-periodnav-sm_&]:h-[24px]"
        aria-label={nextLabel}
        disabled={disableNext}
        onClick={onNext}
      >
        <Icon name="chevronRight" size={size === "sm" ? 14 : 16} />
      </button>

      {onToday && (
        <button type="button" className="ml-[4px] h-[28px] py-0 px-[11px] border border-solid border-border-strong bg-surface rounded-xs text-[12.5px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-hover hover:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-periodnav-sm_&]:h-[24px] [.ui-periodnav-sm_&]:text-[11.5px] [.ui-periodnav-sm_&]:py-0 [.ui-periodnav-sm_&]:px-[9px]" onClick={onToday}>
          {todayLabel}
        </button>
      )}
    </div>
  );
});
