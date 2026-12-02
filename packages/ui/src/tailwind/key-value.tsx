"use client";
import * as React from "react";
import { cn } from "./tw";

export interface KeyValueListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** Labels naast de waarden in plaats van eronder. */
  horizontal?: boolean;
  /** Breedte van de labelkolom bij horizontaal, bv. "38%" of "150px". */
  labelWidth?: string;
  /** Meerdere kolommen naast elkaar; schakelt terug naar één bij weinig ruimte. */
  columns?: number;
  /** Lijn tussen de rijen. */
  divided?: boolean;
  dense?: boolean;
}

export interface KeyValueProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Het label links (of boven). */
  label: React.ReactNode;
  /** De waarde; laat leeg voor het streepje. */
  children?: React.ReactNode;
  /** Wat er in plaats van een lege waarde komt. */
  empty?: React.ReactNode;
  /** Icoontje voor het label. */
  icon?: React.ReactNode;
  /** Laat de waarde op één regel afkappen. */
  truncate?: boolean;
}

/**
 * KeyValueList — labels met hun waarde, zoals in een dossierkop of een
 * detailpaneel. Horizontaal lijnen de labels netjes onder elkaar uit.
 */
export const KeyValueList = React.forwardRef<HTMLDListElement, KeyValueListProps>(
  function KeyValueList(
    { horizontal, labelWidth = "38%", columns, divided, dense, className, style, ...rest },
    ref
  ) {
    return (
      <dl
        ref={ref}
        data-horizontal={horizontal ? "" : undefined}
        data-divided={divided ? "" : undefined}
        data-dense={dense ? "" : undefined}
        className={cn("ui-kv [--lui-kv-label:38%] grid gap-[calc(10px_*_var(--density))] grid-cols-[repeat(var(--lui-kv-cols,_1),_minmax(0,_1fr))] m-0 text-base data-[dense]:gap-[calc(6px_*_var(--density))] data-[dense]:text-sm max-[640px]:grid-cols-[minmax(0,_1fr)]", className)}
        style={
          {
            "--lui-kv-label": labelWidth,
            "--lui-kv-cols": columns && columns > 1 ? columns : undefined,
            ...style,
          } as React.CSSProperties
        }
        {...rest}
      />
    );
  }
);

/** Eén regel in een KeyValueList. */
export const KeyValue = React.forwardRef<HTMLDivElement, KeyValueProps>(function KeyValue(
  { label, children, empty = "—", icon, truncate, className, ...rest },
  ref
) {
  const leeg = children === undefined || children === null || children === "";

  return (
    <div ref={ref} className={cn("grid gap-[2px] min-w-0 [.ui-kv[data-horizontal]_&]:grid-cols-[var(--lui-kv-label)_minmax(0,_1fr)] [.ui-kv[data-horizontal]_&]:gap-[16px] [.ui-kv[data-horizontal]_&]:items-baseline [.ui-kv[data-divided]_&]:pb-[calc(8px_*_var(--density))] [.ui-kv[data-divided]_&]:border-b [.ui-kv[data-divided]_&]:border-solid [.ui-kv[data-divided]_&]:border-b-border [.ui-kv[data-divided]_&]:last:border-b-0 [.ui-kv[data-divided]_&]:last:pb-0", className)} {...rest}>
      <dt className="inline-flex items-center gap-[7px] min-w-0 m-0 text-text-3 text-sm font-[550] [overflow-wrap:anywhere] [&>svg]:flex-none [&>svg]:text-text-3">
        {icon}
        {label}
      </dt>
      <dd className="[.ui-eid-card-fields_&]:tabular-nums m-0 min-w-0 text-text data-[truncate]:overflow-hidden data-[truncate]:text-ellipsis data-[truncate]:whitespace-nowrap data-[empty]:text-text-3" data-truncate={truncate ? "" : undefined} data-empty={leeg ? "" : undefined}>
        {leeg ? empty : children}
      </dd>
    </div>
  );
});
