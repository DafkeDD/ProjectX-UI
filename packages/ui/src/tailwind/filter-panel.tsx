"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface FilterPanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  /** Aantal actieve filters; toont de wisknop zodra het meer dan nul is. */
  activeCount?: number;
  /** Wist alle filters. */
  onClear?: () => void;
  clearLabel?: string;
  /** Donkere rail, zoals de ingeklapte Sidebar. */
  tone?: "surface" | "inverted";
}

export interface FilterGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onToggle"> {
  label: React.ReactNode;
  /** Inklapbaar maken. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Toont zoveel opties en zet de rest achter "toon meer". */
  maxVisible?: number;
  moreLabel?: string;
  lessLabel?: string;
}

export interface FilterOptionProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: React.ReactNode;
  /** Vinkje of bolletje. */
  type?: "checkbox" | "radio";
  checked?: boolean;
  /** Deels aangevinkt, bv. een groep met een deel van de kinderen aan. */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Aantal resultaten rechts. */
  count?: number;
  /** Avatar of icoontje voor het label. */
  lead?: React.ReactNode;
}

/** FilterPanel — kolom met filtergroepen, met een kop en een wisknop. */
export const FilterPanel = React.forwardRef<HTMLDivElement, FilterPanelProps>(function FilterPanel(
  { title, activeCount = 0, onClear, clearLabel = "Wissen", tone = "surface", className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} data-tone={tone} className={cn("ui-filter flex flex-col gap-[4px] w-full max-w-[280px] p-[calc(14px_*_var(--density))_14px] border border-solid border-border rounded-lg bg-surface data-[tone=inverted]:bg-[color:var(--sidebar-ink)] data-[tone=inverted]:border-[color:var(--sidebar-ink-border)] data-[tone=inverted]:text-[color:var(--sidebar-ink-text)]", className)} {...rest}>
      {(title || (activeCount > 0 && onClear)) && (
        <div className="flex items-center gap-[8px] p-[2px_6px_10px]">
          <span className="inline-flex items-center gap-[8px] text-md font-[650] text-text tracking-[-0.01em] [.ui-filter[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-strong)]">
            {title}
            {activeCount > 0 && <span className="inline-grid place-items-center min-w-[20px] h-[20px] py-0 px-[6px] rounded-full bg-accent text-accent-fg text-[11.5px] font-bold">{activeCount}</span>}
          </span>
          {activeCount > 0 && onClear && (
            <button type="button" className="ml-auto border-0 bg-none py-[4px] px-[6px] rounded-xs text-sm font-semibold text-accent cursor-pointer hover:bg-accent-tint focus-visible:outline-none focus-visible:shadow-ring" onClick={onClear}>
              {clearLabel}
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
});

/** Eén groep filters, eventueel inklapbaar en met "toon meer". */
export const FilterGroup = React.forwardRef<HTMLDivElement, FilterGroupProps>(function FilterGroup(
  {
    label,
    collapsible,
    defaultOpen = true,
    open,
    onOpenChange,
    maxVisible,
    moreLabel = "Toon meer",
    lessLabel = "Toon minder",
    className,
    children,
    ...rest
  },
  ref
) {
  const [uitgeklapt, setUitgeklapt] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [alles, setAlles] = React.useState(false);

  const items = React.Children.toArray(children);
  const verborgen = maxVisible !== undefined && items.length > maxVisible && !alles;
  const zichtbaar = verborgen ? items.slice(0, maxVisible) : items;

  return (
    <div ref={ref} data-open={uitgeklapt ? "" : undefined} className={cn("ui-filter-group py-[6px] px-0 border-t border-solid border-t-border [&:first-of-type]:border-t-0 [.ui-filter[data-tone='inverted']_&]:border-[color:var(--sidebar-ink-border)]", className)} {...rest}>
      {collapsible ? (
        <button
          type="button"
          className="flex items-center gap-[8px] w-full py-[7px] px-[6px] border-0 bg-none text-left text-[11.5px] font-[650] tracking-[.08em] uppercase text-text-3 cursor-default [&button]:cursor-pointer [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring [&button:focus-visible]:rounded-xs"
          aria-expanded={uitgeklapt}
          onClick={() => setUitgeklapt(!uitgeklapt)}
        >
          {label}
          <Icon name="chevronDown" size={15} className="ml-auto [transition:transform_var(--dur)_var(--ease)] [.ui-filter-group[data-open]_&]:[transform:rotate(180deg)]" />
        </button>
      ) : (
        <div className="flex items-center gap-[8px] w-full py-[7px] px-[6px] border-0 bg-none text-left text-[11.5px] font-[650] tracking-[.08em] uppercase text-text-3 cursor-default [&button]:cursor-pointer [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring [&button:focus-visible]:rounded-xs">{label}</div>
      )}

      {(!collapsible || uitgeklapt) && (
        <div className="flex flex-col gap-[1px]">
          {zichtbaar}
          {maxVisible !== undefined && items.length > maxVisible && (
            <button type="button" className="" onClick={() => setAlles((vorig) => !vorig)}>
              {alles ? lessLabel : `${moreLabel} (${items.length - maxVisible})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

/** Eén filteroptie: vinkje of bolletje, met tellertje en optioneel een avatar. */
export const FilterOption = React.forwardRef<HTMLInputElement, FilterOptionProps>(
  function FilterOption(
    { label, type = "checkbox", checked, indeterminate, onCheckedChange, count, lead, className, disabled, ...rest },
    ref
  ) {
    const eigen = React.useRef<HTMLInputElement | null>(null);

    React.useEffect(() => {
      if (eigen.current) eigen.current.indeterminate = Boolean(indeterminate);
    }, [indeterminate]);

    return (
      <label className={cn("flex items-center gap-[10px] p-[calc(7px_*_var(--density))_8px] rounded-sm text-base text-text cursor-pointer [transition:background_var(--dur-fast)_var(--ease)] hover:bg-surface-3 [.ui-filter[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-filter[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] data-[disabled]:opacity-[.5] data-[disabled]:cursor-not-allowed", className)} data-disabled={disabled ? "" : undefined}>
        <input
          ref={(node) => {
            eigen.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) (ref as React.RefObject<HTMLInputElement | null>).current = node;
          }}
          type={type}
          className="ui-filter-input absolute opacity-[0] w-0 h-0"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onCheckedChange?.(event.target.checked)}
          {...rest}
        />
        <span className="grid place-items-center w-[17px] h-[17px] flex-none border-[1.5px] border-solid border-border-strong rounded-[5px] bg-surface text-transparent [transition:background_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)_var(--ease)] [.ui-filter-input[type='radio']~&]:rounded-full [.ui-filter-input:checked~&]:bg-accent [.ui-filter-input:checked~&]:border-accent [.ui-filter-input:checked~&]:text-accent-fg [.ui-filter-input:indeterminate~&]:bg-accent [.ui-filter-input:indeterminate~&]:border-accent [.ui-filter-input:indeterminate~&]:text-accent-fg [.ui-filter-input:focus-visible~&]:shadow-ring" aria-hidden="true">
          <Icon name={indeterminate ? "minus" : "check"} size={12} strokeWidth={3} />
        </span>
        {lead && <span className="inline-flex flex-none">{lead}</span>}
        <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{label}</span>
        {count !== undefined && <span className="flex-none text-xs text-text-3 tabular-nums">{count}</span>}
      </label>
    );
  }
);
