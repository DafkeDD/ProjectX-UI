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
}

/** Pagination — paginanavigatie met ellipsis. */
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, siblings = 1, showLabels, summary, className, ...rest },
  ref
) {
  const pages = buildRange(page, pageCount, siblings);

  return (
    <nav ref={ref} aria-label="Paginering" className={cn("flex items-center justify-between gap-[16px] flex-wrap [.ui-table-toolbar>&]:ml-auto", className)} {...rest}>
      {summary && <div className="text-[13px] text-text-3">{summary}</div>}
      <div className="flex items-center gap-[4px] ml-auto">
        <button
          type="button"
          className="inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed"
          disabled={page <= 1}
          aria-label="Vorige pagina"
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name="chevronLeft" size={16} />
          {showLabels && <span>Vorige</span>}
        </button>

        {pages.map((entry, index) =>
          entry === "…" ? (
            <span key={`gap-${index}`} className="min-w-[24px] text-center text-text-3 text-[13px]" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              className={cn("inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed", entry === page && "bg-accent-tint text-accent-active border-accent-border")}
              aria-current={entry === page ? "page" : undefined}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          className="inline-flex items-center justify-center gap-[6px] min-w-[34px] h-[34px] py-0 px-[9px] border border-solid border-transparent bg-transparent rounded-xs cursor-pointer text-[13px] font-semibold text-text-2 [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed"
          disabled={page >= pageCount}
          aria-label="Volgende pagina"
          onClick={() => onPageChange(page + 1)}
        >
          {showLabels && <span>Volgende</span>}
          <Icon name="chevronRight" size={16} />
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
