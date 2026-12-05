"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_ALIGN: Record<string, string> = {
  "left": "text-left",
  "center": "text-center",
  "right": "text-right",
};

const KLASSEN_ALIGN_2: Record<string, string> = {
  "left": "text-left",
  "center": "text-center",
  "right": "text-right",
};

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Compactere rijen. */
  dense?: boolean;
  /** Wikkel de tabel in een kaart met rand en schaduw. */
  wrapped?: boolean;
  /** Minimale breedte voordat er horizontaal gescrold wordt. */
  minWidth?: number;
  /** Om de andere rij een lichte achtergrond. */
  striped?: boolean;
  /** Kop blijft staan bij het scrollen; geef maxHeight mee om te scrollen. */
  stickyHeader?: boolean;
  /** Maximale hoogte van de scrollcontainer, bv. 420. */
  maxHeight?: number;
  /**
   * Op een smalle plek (560px of minder, bv. een gsm) wordt elke rij een kaartje met de cellen
   * onder elkaar, in plaats van horizontaal te scrollen. Geef elke TableCell een `label`
   * (de kolomnaam); een cel zonder label staat bovenaan als titel van het kaartje.
   */
  stack?: boolean;
}

/** Table — datatabel met sticky-vriendelijke kop en scrollcontainer. */
export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  { dense, wrapped = true, minWidth = 560, striped, stickyHeader, maxHeight, stack, className, children, ...rest },
  ref
) {
  const table = (
    <table
      ref={ref}
      className={cn(
        "w-full [border-collapse:collapse] text-base",
        dense && "ui-table-dense",
        striped && "ui-table-striped",
        stickyHeader && "ui-table-sticky",
        stack && "ui-table-stack [@container(max-width:_560px)]:min-w-0! [@container(max-width:_560px)]:block",
        className
      )}
      style={{ minWidth }}
      {...rest}
    >
      {children}
    </table>
  );

  const scroll = (
    <div className={cn("overflow-x-auto [-webkit-overflow-scrolling:touch]", stack && "[container-type:inline-size]")} style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}>
      {table}
    </div>
  );

  if (!wrapped) return scroll;
  return <div className="bg-surface border border-solid border-border rounded-lg shadow-sm overflow-hidden">{scroll}</div>;
});

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...rest }, ref) {
  return <thead ref={ref} className={cn("[@container(max-width:_560px)]:[.ui-table-stack_&]:absolute [@container(max-width:_560px)]:[.ui-table-stack_&]:w-[1px] [@container(max-width:_560px)]:[.ui-table-stack_&]:h-[1px] [@container(max-width:_560px)]:[.ui-table-stack_&]:overflow-hidden [@container(max-width:_560px)]:[.ui-table-stack_&]:[clip-path:inset(50%)] [@container(max-width:_560px)]:[.ui-table-stack_&]:whitespace-nowrap", className)} {...rest} />;
});

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...rest }, ref) {
  return <tbody ref={ref} className={cn("ui-table-body [@container(max-width:_560px)]:[.ui-table-stack_&]:block [.ui-table-striped_&]:[&_tr:nth-child(even)]:bg-surface-2 [.ui-table-striped_&]:[&_tr:nth-child(even):hover]:bg-surface-hover", className)} {...rest} />;
});

export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(function TableFooter({ className, ...rest }, ref) {
  return <tfoot ref={ref} className={cn("ui-table-footer [@container(max-width:_560px)]:[.ui-table-stack_&]:block", className)} {...rest} />;
});

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Rij reageert op klikken. */
  clickable?: boolean;
  selected?: boolean;
}

export const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(function TableRow(
  { clickable, selected, className, ...rest },
  ref
) {
  return (
    <tr
      ref={ref}
      data-selected={selected ? "" : undefined}
      className={cn("ui-table-row [transition:background_var(--dur-fast)] data-[selected]:bg-accent-tint [@container(max-width:_560px)]:[.ui-table-stack_&]:block [@container(max-width:_560px)]:[.ui-table-stack_&]:py-[8px] [@container(max-width:_560px)]:[.ui-table-stack_&]:px-0 [@container(max-width:_560px)]:[.ui-table-stack_&]:border-b [@container(max-width:_560px)]:[.ui-table-stack_&]:border-solid [@container(max-width:_560px)]:[.ui-table-stack_&]:border-b-border [@container(max-width:_560px)]:[.ui-table-stack_.ui-table-body_&]:last:border-b-0", clickable && "cursor-pointer hover:bg-surface-hover", className)}
      {...rest}
    />
  );
});

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** Maakt de kolomkop klikbaar om te sorteren. */
  sortable?: boolean;
  sorted?: "asc" | "desc" | false;
  align?: "left" | "center" | "right";
}

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(function TableHead(
  { sortable, sorted, align = "left", className, children, onClick, ...rest },
  ref
) {
  return (
    <th
      ref={ref}
      scope="col"
      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
      className={cn("text-left text-[12px] font-semibold tracking-[.03em] uppercase text-text-3 p-[calc(12px_*_var(--density))_18px] bg-surface-2 border-b border-solid border-b-border whitespace-nowrap [.ui-table-dense_&]:py-[9px] [.ui-table-dense_&]:px-[14px] [.ui-table-sticky_&]:sticky [.ui-table-sticky_&]:top-0 [.ui-table-sticky_&]:z-[1] [.ui-table-sticky_&]:bg-surface-2 [.ui-table-sticky_&]:shadow-[inset_0_-1px_0_var(--border)]", `${KLASSEN_ALIGN[String(align)] ?? ""}`, sortable && "cursor-pointer select-none hover:text-text-2", className)}
      onClick={sortable ? onClick : undefined}
      {...rest}
    >
      <span className="inline-flex items-center gap-[6px]">
        {children}
        {sortable && (
          <Icon
            name={sorted === "asc" ? "chevronUp" : sorted === "desc" ? "chevronDown" : "chevronsUpDown"}
            size={13}
            className={cn("[.ui-datatable[data-header='accent']_thead_th_&]:text-[color:inherit] [.ui-datatable[data-header='accent']_thead_th_&]:opacity-[.75] opacity-[.5]", sorted && "opacity-[1] text-accent")}
          />
        )}
      </span>
    </th>
  );
});

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: "left" | "center" | "right";
  /** Nadrukkelijke tekstkleur (voor de eerste kolom). */
  strong?: boolean;
  /** Kolomnaam, getoond voor de waarde als de tabel gestapeld is (zie `stack` op Table). */
  label?: string;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { align = "left", strong, label, className, ...rest },
  ref
) {
  return (
    <td
      ref={ref}
      data-label={label}
      className={cn("p-[calc(14px_*_var(--density))_18px] border-b border-solid border-b-border text-text-2 [vertical-align:middle] [.ui-table-body_.ui-table-row:last-child_&]:border-b-0 [.ui-table-dense_&]:py-[9px] [.ui-table-dense_&]:px-[14px] [.ui-table-footer_&]:bg-surface-2 [.ui-table-footer_&]:font-semibold [.ui-table-footer_&]:text-text [.ui-table-footer_&]:border-t [.ui-table-footer_&]:border-solid [.ui-table-footer_&]:border-t-border [.ui-table-footer_&]:border-b-0 [@container(max-width:_560px)]:[.ui-table-stack_&]:grid [@container(max-width:_560px)]:[.ui-table-stack_&]:grid-cols-[minmax(80px,_34%)_minmax(0,_1fr)] [@container(max-width:_560px)]:[.ui-table-stack_&]:gap-[12px] [@container(max-width:_560px)]:[.ui-table-stack_&]:items-baseline [@container(max-width:_560px)]:[.ui-table-stack_&]:[justify-items:start] [@container(max-width:_560px)]:[.ui-table-stack_&]:py-[5px] [@container(max-width:_560px)]:[.ui-table-stack_&]:px-[16px] [@container(max-width:_560px)]:[.ui-table-stack_&]:border-b-0 [@container(max-width:_560px)]:[.ui-table-stack_&]:text-left [@container(max-width:_560px)]:[.ui-table-stack_&]:[overflow-wrap:anywhere] [@container(max-width:_560px)]:[.ui-table-stack_&]:before:content-[attr(data-label)] [@container(max-width:_560px)]:[.ui-table-stack_&]:before:text-[11px] [@container(max-width:_560px)]:[.ui-table-stack_&]:before:font-semibold [@container(max-width:_560px)]:[.ui-table-stack_&]:before:tracking-[.03em] [@container(max-width:_560px)]:[.ui-table-stack_&]:before:uppercase [@container(max-width:_560px)]:[.ui-table-stack_&]:before:text-text-3 [@container(max-width:_560px)]:[.ui-table-stack_&]:[&:not([data-label])]:block [@container(max-width:_560px)]:[.ui-table-stack_&]:[&:not([data-label])]:before:content-[none]", `${KLASSEN_ALIGN_2[String(align)] ?? ""}`, strong && "text-text font-semibold", className)}
      {...rest}
    />
  );
});

export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(function TableCaption({ className, ...rest }, ref) {
  return <caption ref={ref} className={cn("[caption-side:bottom] py-[12px] px-[18px] text-sm text-text-3 text-left", className)} {...rest} />;
});

/** Toolbar boven een tabel (zoekveld, filters, knoppen). */
export const TableToolbar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function TableToolbar({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("ui-table-toolbar flex items-center gap-[12px] flex-wrap mb-[14px]", className)} {...rest} />;
  }
);
