"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_ROW_ICON: Record<string, string> = {
  "accent": "bg-accent-tint text-accent",
  "green": "bg-green-tint text-green",
  "amber": "bg-amber-tint text-amber",
  "red": "bg-red-tint text-red",
  "blue": "bg-blue-tint text-blue",
  "violet": "bg-violet-tint text-violet",
};

export interface RowListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rand en schaduw rond de hele lijst. */
  bordered?: boolean;
  /** Losse rijen met ruimte ertussen in plaats van scheidingslijnen. */
  separated?: boolean;
  dense?: boolean;
}

/** RowList — container voor ListRow's, met scheidingslijnen of als losse kaartjes. */
export const RowList = React.forwardRef<HTMLDivElement, RowListProps>(function RowList(
  { bordered, separated, dense, className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "ui-rowlist flex flex-col min-w-0",
        bordered && "bg-surface border border-solid border-border rounded-lg shadow-sm overflow-hidden",
        separated && "ui-rowlist-separated gap-[10px]",
        dense && "ui-rowlist-dense",
        className
      )}
      {...rest}
    />
  );
});

export interface ListRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Avatar, icoontegel of vinkje links. */
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Vaste kolom vóór de titel, bv. een tijdstip. */
  lead?: React.ReactNode;
  /** Badges of tekst rechts van de titel. */
  trailing?: React.ReactNode;
  /** Knoppen helemaal rechts. */
  actions?: React.ReactNode;
  clickable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  /** Rendert je eigen element (link, button) met behoud van stijl. */
  asChild?: boolean;
  /** Gekleurd streepje links, bv. per type of status. */
  accent?: string;
}

/**
 * ListRow — één rij in een lijst: afspraak, document, gebruiker of melding.
 * Alles behalve de titel is optioneel, dus dezelfde rij past in elk scherm.
 */
export const ListRow = React.forwardRef<HTMLDivElement, ListRowProps>(function ListRow(
  {
    leading,
    title,
    subtitle,
    lead,
    trailing,
    actions,
    clickable,
    selected,
    disabled,
    asChild,
    accent,
    className,
    children,
    style,
    ...rest
  },
  ref
) {
  const Comp = (asChild ? Slot : "div") as React.ElementType;
  const slot = slotChildren(asChild, children);

  return (
    <Comp
      ref={ref}
      data-selected={selected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      tabIndex={clickable && !asChild ? 0 : undefined}
      role={clickable && !asChild ? "button" : undefined}
      className={cn("ui-row [.ui-rowlist:not(.ui-rowlist-separated)>.ui-row+&]:border-t [.ui-rowlist:not(.ui-rowlist-separated)>.ui-row+&]:border-solid [.ui-rowlist:not(.ui-rowlist-separated)>.ui-row+&]:border-t-border [.ui-rowlist-separated>&]:border [.ui-rowlist-separated>&]:border-solid [.ui-rowlist-separated>&]:border-border [.ui-rowlist-separated>&]:rounded-md [.ui-rowlist-separated>&]:bg-surface [--lui-row-accent:transparent] relative flex items-center gap-[13px] p-[calc(13px_*_var(--density))_16px] min-w-0 text-text no-underline [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] [.ui-rowlist-dense_&]:py-[9px] [.ui-rowlist-dense_&]:px-[12px] [.ui-rowlist-dense_&]:gap-[10px] data-[selected]:bg-accent-tint [.ui-rowlist-separated>&]:data-[selected]:border-accent data-[disabled]:opacity-[.55] data-[disabled]:pointer-events-none max-[640px]:flex-wrap", clickable && "cursor-pointer hover:bg-surface-hover focus-visible:outline-none focus-visible:shadow-[inset_var(--ring)]", className)}
      style={{ ...(accent ? ({ ["--lui-row-accent" as string]: accent } as React.CSSProperties) : {}), ...style }}
      {...rest}
    >
      {slot.wrap(
        <>
      {accent && <span className="absolute left-0 top-[8px] bottom-[8px] w-[3px] rounded-[0_3px_3px_0] bg-[color:var(--lui-row-accent)]" aria-hidden="true" />}
      {lead && <div className="flex-none min-w-[54px] text-[13px] font-[650] text-text tabular-nums">{lead}</div>}
      {leading && <div className="flex-none flex items-center">{leading}</div>}

      <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
        <div className="text-[14px] font-semibold text-text leading-[1.35] overflow-hidden text-ellipsis">{title}</div>
        {subtitle && <div className="text-[12.5px] text-text-3 leading-[1.4] overflow-hidden text-ellipsis">{subtitle}</div>}
        {slot.inner}
      </div>

      {trailing && <div className="flex-none flex items-center gap-[8px] text-[13px] text-text-2">{trailing}</div>}
      {actions && <div className="flex-none flex items-center gap-[7px] max-[640px]:ml-auto">{actions}</div>}
        </>
      )}
    </Comp>
  );
});

export interface RowIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet" | "neutral";
  size?: number;
  square?: boolean;
}

/** RowIcon — getinte icoontegel voor in de `leading` van een rij. */
export const RowIcon = React.forwardRef<HTMLSpanElement, RowIconProps>(function RowIcon(
  { tone = "neutral", size = 36, square, className, style, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      className={cn("grid place-items-center flex-none rounded-md bg-surface-3 text-text-3 [&_svg]:w-[45%] [&_svg]:h-[45%]", `${KLASSEN_ROW_ICON[String(tone)] ?? ""}`, className)}
      style={{ width: size, height: size, borderRadius: square ? "var(--r-sm)" : undefined, ...style }}
      {...rest}
    />
  );
});
