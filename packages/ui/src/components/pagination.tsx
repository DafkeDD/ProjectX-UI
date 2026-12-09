"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-pagination", className)}
      data-variant={variant}
      style={{ ...style, ["--lui-pg-p" as string]: pageCount > 1 ? (page - 1) / (pageCount - 1) : 1 }}
      {...rest}
    >
      {summary && <div className="lui-pagination-summary">{summary}</div>}
      <div className="lui-pagination-controls">
        <button
          type="button"
          className="lui-pagination-btn"
          disabled={page <= 1}
          aria-label="Vorige pagina"
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name={variant === "dots" ? "chevronsLeft" : "chevronLeft"} size={16} />
          {showLabels && <span>Vorige</span>}
        </button>

        {variant === "progress" && (
          <span className="lui-pagination-progress">
            <span className="lui-pagination-bar" aria-hidden="true">
              <span />
            </span>
            <span className="lui-pagination-count" aria-live="polite">
              {page} / {pageCount}
            </span>
          </span>
        )}

        {pages.map((entry, index) =>
          entry === "…" ? (
            <span key={`gap-${index}`} className="lui-pagination-gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              className={cn("lui-pagination-btn", entry === page && "lui-pagination-btn-active")}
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
          className="lui-pagination-btn"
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
