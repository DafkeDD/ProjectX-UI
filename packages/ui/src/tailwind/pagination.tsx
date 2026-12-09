"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Aantal paginaknoppen rond de huidige pagina. */
  siblings?: number;
  /** Toont "Vorige"/"Volgende" met tekst in plaats van alleen pijlen. */
  showLabels?: boolean;
  /** Tekst links, bv. "1–10 van 84". */
  summary?: React.ReactNode;
  /**
   * Stijl: classic (standaard), pills, bordered, track (streepje onder), segmented (één balk),
   * dots (bolletjes), progress (balk met 3 / 5) of steps (genummerde stappen met lijnen).
   */
  variant?: PaginationVariant;
}

export type PaginationVariant = "classic" | "pills" | "bordered" | "track" | "segmented" | "dots" | "progress" | "steps";

/** Pagination — paginanavigatie met ellipsis. */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, siblings = 1, showLabels, summary, variant = "classic", className, style, ...rest },
  ref
) {
  const alles = variant === "dots" || variant === "steps";
  const pages = variant === "progress" ? [] : alles && pageCount <= 12 ? Array.from({ length: pageCount }, (_, i) => i + 1) : buildRange(page, pageCount, siblings);

  return (
    <nav
      ref={ref}
      aria-label="Paginering"
      className={cn("ui-pagination flex items-center justify-between gap-[16px] flex-wrap data-[variant=segmented]:[&_[data-page]]:h-[34px] data-[variant=segmented]:[&_[data-page]]:border data-[variant=segmented]:[&_[data-page]]:border-solid data-[variant=segmented]:[&_[data-page]]:border-border data-[variant=segmented]:[&_[data-page]]:rounded-none data-[variant=segmented]:[&_[data-page]]:ml-[-1px] data-[variant=segmented]:[&_[data-page]]:inline-grid data-[variant=segmented]:[&_[data-page]]:place-items-center data-[variant=segmented]:[&_[data-edge='start']]:rounded-[var(--r-md)_0_0_var(--r-md)] data-[variant=segmented]:[&_[data-edge='start']]:ml-[6px] data-[variant=segmented]:[&_[data-edge='end']]:rounded-[0_var(--r-md)_var(--r-md)_0] data-[variant=segmented]:[&_[data-edge='end']]:mr-[6px] data-[variant=dots]:[&_[data-page]]:min-w-[18px] data-[variant=dots]:[&_[data-page]]:w-[18px] data-[variant=dots]:[&_[data-page]]:p-0 data-[variant=dots]:[&_[data-page]::before]:content-[''] data-[variant=dots]:[&_[data-page]::before]:w-[7px] data-[variant=dots]:[&_[data-page]::before]:h-[7px] data-[variant=dots]:[&_[data-page]::before]:rounded-[99px] data-[variant=dots]:[&_[data-page]::before]:bg-text-3 data-[variant=dots]:[&_[data-page]::before]:opacity-[.45] data-[variant=dots]:[&_[data-page]::before]:[transition:width_var(--dur)_var(--ease-pop),_background_var(--dur)_var(--ease),_opacity_var(--dur)] data-[variant=dots]:[&_[data-page]:hover:not(:disabled)]:bg-transparent data-[variant=steps]:[&_[data-page]]:relative data-[variant=steps]:[&_[data-page]]:min-w-[28px] data-[variant=steps]:[&_[data-page]]:w-[28px] data-[variant=steps]:[&_[data-page]]:h-[28px] data-[variant=steps]:[&_[data-page]]:p-0 data-[variant=steps]:[&_[data-page]]:ml-[22px] data-[variant=steps]:[&_[data-page]]:rounded-full data-[variant=steps]:[&_[data-page]]:border-border data-[variant=steps]:[&_[data-page]]:text-[12px] data-[variant=steps]:[&_[data-page]::before]:content-[''] data-[variant=steps]:[&_[data-page]::before]:absolute data-[variant=steps]:[&_[data-page]::before]:right-full data-[variant=steps]:[&_[data-page]::before]:top-[50%] data-[variant=steps]:[&_[data-page]::before]:w-[22px] data-[variant=steps]:[&_[data-page]::before]:h-[2px] data-[variant=steps]:[&_[data-page]::before]:mr-[1px] data-[variant=steps]:[&_[data-page]::before]:bg-border data-[variant=steps]:[&_[data-page]::before]:[transition:background_var(--dur)_var(--ease)] data-[variant=steps]:[&_[data-edge='start']::before]:hidden data-[variant=steps]:[&_[data-edge='start']]:ml-[8px] [.ui-table-toolbar>&]:ml-auto", className)}
      data-variant={variant}
      style={{ ...style, ["--lui-pg-p" as string]: pageCount > 1 ? (page - 1) / (pageCount - 1) : 1 }}
      {...rest}
    >
      {summary && <div className="text-[13px] text-text-3">{summary}</div>}
      <div className="flex items-center gap-[4px] ml-auto [.ui-pagination[data-variant='segmented']_&]:gap-0 [.ui-pagination[data-variant='steps']_&]:gap-0">
        <button
          type="button"
          className="ui-pagination-btn inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-pagination[data-variant='pills']_&]:rounded-full [.ui-pagination[data-variant='bordered']_&]:border-border [.ui-pagination[data-variant='bordered']_&]:rounded-sm [.ui-pagination[data-variant='track']_&]:relative [.ui-pagination[data-variant='track']_&]:rounded-none [.ui-pagination[data-variant='track']_&]:after:content-[''] [.ui-pagination[data-variant='track']_&]:after:absolute [.ui-pagination[data-variant='track']_&]:after:left-[25%] [.ui-pagination[data-variant='track']_&]:after:right-[25%] [.ui-pagination[data-variant='track']_&]:after:bottom-[2px] [.ui-pagination[data-variant='track']_&]:after:h-[3px] [.ui-pagination[data-variant='track']_&]:after:rounded-[99px] [.ui-pagination[data-variant='track']_&]:after:bg-accent [.ui-pagination[data-variant='track']_&]:after:[transform:scaleX(0)] [.ui-pagination[data-variant='track']_&]:after:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-pagination[data-variant='steps']_&]:data-[done]:bg-accent-tint [.ui-pagination[data-variant='steps']_&]:data-[done]:border-accent-border [.ui-pagination[data-variant='steps']_&]:data-[done]:text-accent-active [.ui-pagination[data-variant='steps']_&]:data-[done]:before:bg-accent [.ui-pagination[data-variant='steps']_&]:[&[aria-label='Volgende_pagina']]:ml-[8px] motion-reduce:[.ui-pagination[data-variant='track']_&]:after:[transition:none]"
          disabled={page <= 1}
          aria-label="Vorige pagina"
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name={variant === "dots" ? "chevronsLeft" : "chevronLeft"} size={16} />
          {showLabels && <span>Vorige</span>}
        </button>

        {variant === "progress" && (
          <span className="inline-flex items-center gap-[10px] my-0 mx-[6px]">
            <span className="w-[120px] h-[5px] rounded-[99px] bg-surface-3 overflow-hidden [&_span]:block [&_span]:h-full [&_span]:w-[calc(8%_+_var(--lui-pg-p,_0)_*_92%)] [&_span]:rounded-[inherit] [&_span]:bg-accent [&_span]:[transition:width_.4s_var(--ease-out)] motion-reduce:[&_span]:[transition:none]" aria-hidden="true">
              <span />
            </span>
            <span className="min-w-[40px] text-[13px] font-semibold text-text-2 tabular-nums" aria-live="polite">
              {page} / {pageCount}
            </span>
          </span>
        )}

        {pages.map((entry, index) =>
          entry === "…" ? (
            <span key={`gap-${index}`} className="min-w-[24px] text-center text-text-3 text-[13px] [.ui-pagination[data-variant='segmented']_&]:h-[34px] [.ui-pagination[data-variant='segmented']_&]:border [.ui-pagination[data-variant='segmented']_&]:border-solid [.ui-pagination[data-variant='segmented']_&]:border-border [.ui-pagination[data-variant='segmented']_&]:rounded-none [.ui-pagination[data-variant='segmented']_&]:ml-[-1px] [.ui-pagination[data-variant='segmented']_&]:inline-grid [.ui-pagination[data-variant='segmented']_&]:place-items-center" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              className={cn("ui-pagination-btn inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-pagination[data-variant='pills']_&]:rounded-full [.ui-pagination[data-variant='bordered']_&]:border-border [.ui-pagination[data-variant='bordered']_&]:rounded-sm [.ui-pagination[data-variant='track']_&]:relative [.ui-pagination[data-variant='track']_&]:rounded-none [.ui-pagination[data-variant='track']_&]:after:content-[''] [.ui-pagination[data-variant='track']_&]:after:absolute [.ui-pagination[data-variant='track']_&]:after:left-[25%] [.ui-pagination[data-variant='track']_&]:after:right-[25%] [.ui-pagination[data-variant='track']_&]:after:bottom-[2px] [.ui-pagination[data-variant='track']_&]:after:h-[3px] [.ui-pagination[data-variant='track']_&]:after:rounded-[99px] [.ui-pagination[data-variant='track']_&]:after:bg-accent [.ui-pagination[data-variant='track']_&]:after:[transform:scaleX(0)] [.ui-pagination[data-variant='track']_&]:after:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-pagination[data-variant='steps']_&]:data-[done]:bg-accent-tint [.ui-pagination[data-variant='steps']_&]:data-[done]:border-accent-border [.ui-pagination[data-variant='steps']_&]:data-[done]:text-accent-active [.ui-pagination[data-variant='steps']_&]:data-[done]:before:bg-accent [.ui-pagination[data-variant='steps']_&]:[&[aria-label='Volgende_pagina']]:ml-[8px] motion-reduce:[.ui-pagination[data-variant='track']_&]:after:[transition:none]", entry === page && "bg-accent-tint text-accent-active border-accent-border [.ui-pagination[data-variant='pills']_&]:bg-accent [.ui-pagination[data-variant='pills']_&]:border-accent [.ui-pagination[data-variant='pills']_&]:text-accent-fg [.ui-pagination[data-variant='bordered']_&]:bg-transparent [.ui-pagination[data-variant='bordered']_&]:border-[2px] [.ui-pagination[data-variant='bordered']_&]:border-solid [.ui-pagination[data-variant='bordered']_&]:border-accent [.ui-pagination[data-variant='bordered']_&]:text-accent-active [.ui-pagination[data-variant='track']_&]:bg-transparent [.ui-pagination[data-variant='track']_&]:border-transparent [.ui-pagination[data-variant='track']_&]:text-text [.ui-pagination[data-variant='track']_&]:after:[transform:scaleX(1)] [.ui-pagination[data-variant='segmented']_&]:bg-surface-3 [.ui-pagination[data-variant='segmented']_&]:border-border [.ui-pagination[data-variant='segmented']_&]:text-text [.ui-pagination[data-variant='dots']_&]:bg-transparent [.ui-pagination[data-variant='dots']_&]:border-transparent [.ui-pagination[data-variant='dots']_&]:w-[30px]! [.ui-pagination[data-variant='dots']_&]:before:w-[24px]! [.ui-pagination[data-variant='dots']_&]:before:bg-accent! [.ui-pagination[data-variant='dots']_&]:before:opacity-[1]! [.ui-pagination[data-variant='steps']_&]:[&.ui-pagination-btn]:before:bg-accent [.ui-pagination[data-variant='steps']_&]:bg-accent [.ui-pagination[data-variant='steps']_&]:border-accent [.ui-pagination[data-variant='steps']_&]:text-accent-fg")}
              aria-current={entry === page ? "page" : undefined}
              aria-label={variant === "dots" ? `Pagina ${entry}` : undefined}
              data-page=""
              data-edge={index === 0 ? "start" : index === pages.length - 1 ? "end" : undefined}
              data-done={variant === "steps" && entry < page ? "" : undefined}
              onClick={() => onPageChange(entry)}
            >
              {variant === "dots" ? null : entry}
            </button>
          )
        )}

        <button
          type="button"
          className="ui-pagination-btn inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed [.ui-pagination[data-variant='pills']_&]:rounded-full [.ui-pagination[data-variant='bordered']_&]:border-border [.ui-pagination[data-variant='bordered']_&]:rounded-sm [.ui-pagination[data-variant='track']_&]:relative [.ui-pagination[data-variant='track']_&]:rounded-none [.ui-pagination[data-variant='track']_&]:after:content-[''] [.ui-pagination[data-variant='track']_&]:after:absolute [.ui-pagination[data-variant='track']_&]:after:left-[25%] [.ui-pagination[data-variant='track']_&]:after:right-[25%] [.ui-pagination[data-variant='track']_&]:after:bottom-[2px] [.ui-pagination[data-variant='track']_&]:after:h-[3px] [.ui-pagination[data-variant='track']_&]:after:rounded-[99px] [.ui-pagination[data-variant='track']_&]:after:bg-accent [.ui-pagination[data-variant='track']_&]:after:[transform:scaleX(0)] [.ui-pagination[data-variant='track']_&]:after:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-pagination[data-variant='steps']_&]:data-[done]:bg-accent-tint [.ui-pagination[data-variant='steps']_&]:data-[done]:border-accent-border [.ui-pagination[data-variant='steps']_&]:data-[done]:text-accent-active [.ui-pagination[data-variant='steps']_&]:data-[done]:before:bg-accent [.ui-pagination[data-variant='steps']_&]:[&[aria-label='Volgende_pagina']]:ml-[8px] motion-reduce:[.ui-pagination[data-variant='track']_&]:after:[transition:none]"
          disabled={page >= pageCount}
          aria-label="Volgende pagina"
          onClick={() => onPageChange(page + 1)}
        >
          {showLabels && <span>Volgende</span>}
          <Icon name={variant === "dots" ? "chevronsRight" : "chevronRight"} size={16} />
        </button>
      </div>
    </nav>
  );
});

function buildRange(page: number, pageCount: number, siblings: number): Array<number | "…"> {
  const total = siblings * 2 + 5;
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, index) => index + 1);

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);
  const showLeftGap = left > 2;
  const showRightGap = right < pageCount - 1;

  const range: Array<number | "…"> = [1];
  if (showLeftGap) range.push("…");
  for (let index = Math.max(2, left); index <= Math.min(pageCount - 1, right); index += 1) range.push(index);
  if (showRightGap) range.push("…");
  range.push(pageCount);
  return range;
}
