"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Checkbox } from "./checkbox";
import { useControllableState } from "../lib/hooks";

export interface SelectableItem {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Kleurtoon van het icoonvlakje. */
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet" | "neutral";
  disabled?: boolean;
}

export interface SelectableGridProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "onChange"> {
  items: SelectableItem[];
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Aangeklikt item openen in plaats van selecteren. */
  onOpen?: (item: SelectableItem) => void;
  /** Kolommen per breekpunt, bv. { 0: 2, 640: 3 }. */
  columns?: number | Record<number, number>;
  /** Balk met bulkacties onderaan zodra er iets geselecteerd is. */
  actions?: React.ReactNode;
  /** Label op de standaardknop in de balk. */
  actionLabel?: (count: number) => React.ReactNode;
  onAction?: (ids: string[]) => void;
  /** Tint van de actiebalk. */
  actionTone?: "accent" | "red" | "violet";
  /** Alles-selecteren-vinkje boven het raster. */
  showSelectAll?: boolean;
  selectAllLabel?: string;
  emptyTitle?: React.ReactNode;
  emptyDescription?: React.ReactNode;
  emptyIcon?: React.ReactNode;
}

/**
 * SelectableGrid — raster van kaarten die je aanvinkt, met een balk die
 * verschijnt zodra er iets geselecteerd is. De balk zweeft onder het raster en
 * verdwijnt weer zodra de selectie leeg is.
 */
export const SelectableGrid = React.forwardRef<HTMLDivElement, SelectableGridProps>(
  function SelectableGrid(
    {
      items,
      selected,
      defaultSelected,
      onSelectedChange,
      onOpen,
      columns = { 0: 2, 640: 3 },
      actions,
      actionLabel = (aantal) => `${aantal} item${aantal === 1 ? "" : "s"} verwijderen`,
      onAction,
      actionTone = "accent",
      showSelectAll,
      selectAllLabel = "Alles selecteren",
      emptyTitle = "Niets meer over",
      emptyDescription,
      emptyIcon,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const [keuze, setKeuze] = useControllableState<string[]>({
      value: selected,
      defaultValue: defaultSelected ?? [],
      onChange: onSelectedChange,
    });

    const kiesbaar = items.filter((item) => !item.disabled).map((item) => item.id);
    const allesAan = kiesbaar.length > 0 && kiesbaar.every((id) => keuze.includes(id));
    const sommige = !allesAan && kiesbaar.some((id) => keuze.includes(id));

    const wissel = (id: string) =>
      setKeuze(keuze.includes(id) ? keuze.filter((item) => item !== id) : [...keuze, id]);

    /* Breekpunten naar een media-onafhankelijke grid-variabele. */
    const kolomStijl = React.useMemo<React.CSSProperties>(() => {
      if (typeof columns === "number") {
        return { ["--lui-selgrid-cols" as string]: columns };
      }
      const punten = Object.keys(columns).map(Number).sort((a, b) => a - b);
      return { ["--lui-selgrid-cols" as string]: columns[punten[0]] ?? 2 };
    }, [columns]);

    const breekpunten =
      typeof columns === "number"
        ? []
        : Object.entries(columns)
            .map(([punt, aantal]) => [Number(punt), aantal] as const)
            .filter(([punt]) => punt > 0)
            .sort((a, b) => a[0] - b[0]);

    const eigenId = React.useId().replace(/:/g, "");

    return (
      <div ref={ref} className={cn("[--lui-selgrid-cols:2] grid gap-[12px] w-full", className)} style={{ ...style, ...kolomStijl }} {...rest}>
        {breekpunten.length > 0 && (
          <style>
            {breekpunten
              .map(
                ([punt, aantal]) =>
                  `@media (min-width:${punt}px){[data-selgrid="${eigenId}"]{--lui-selgrid-cols:${aantal}}}`
              )
              .join("")}
          </style>
        )}

        {showSelectAll && items.length > 0 && (
          <div className="flex items-center justify-between gap-[12px]">
            <Checkbox
              checked={allesAan}
              indeterminate={sommige}
              onChange={() => setKeuze(allesAan ? [] : kiesbaar)}
              label={selectAllLabel}
              size="sm"
            />
            {keuze.length > 0 && (
              <button type="button" className="border-0 bg-transparent text-text-3 text-sm cursor-pointer hover:text-text hover:[text-decoration:underline] focus-visible:outline-none focus-visible:shadow-ring" onClick={() => setKeuze([])}>
                Selectie opheffen
              </button>
            )}
          </div>
        )}

        {items.length === 0 ? (
          <div className="grid [justify-items:center] gap-[4px] py-[34px] px-[16px] border border-dashed border-border-strong rounded-md">
            <span className="grid place-items-center w-[40px] h-[40px] mb-[6px] rounded-full bg-[color:color-mix(in_oklab,_var(--green)_14%,_transparent)] text-green">{emptyIcon ?? <Icon name="checkCircle" size={20} />}</span>
            <p className="m-0 text-sm font-[650] text-text">{emptyTitle}</p>
            {emptyDescription && <p className="m-0 text-[12.5px] text-text-3">{emptyDescription}</p>}
          </div>
        ) : (
          <div className="grid gap-[10px] grid-cols-[repeat(var(--lui-selgrid-cols),_minmax(0,_1fr))]" data-selgrid={eigenId}>
            {items.map((item) => {
              const aan = keuze.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="ui-selgrid-card relative grid border border-solid border-border rounded-md bg-surface [transition:border-color_var(--dur-fast),_background_var(--dur-fast),_transform_var(--dur-fast)] hover:border-border-strong hover:[transform:translateY(-1px)] data-[selected]:border-accent data-[selected]:bg-[color:color-mix(in_oklab,_var(--accent)_7%,_var(--surface))] data-[disabled]:opacity-[.5] [&[data-disabled]:hover]:[transform:none] [&[data-disabled]:hover]:border-border motion-reduce:hover:[transform:none]"
                  data-selected={aan ? "" : undefined}
                  data-disabled={item.disabled ? "" : undefined}
                  data-tone={item.tone}
                >
                  <Checkbox
                    className="absolute top-[9px] start-[9px] z-[1]"
                    checked={aan}
                    disabled={item.disabled}
                    onChange={() => wissel(item.id)}
                    aria-label={typeof item.title === "string" ? item.title : "Item selecteren"}
                  />
                  <button
                    type="button"
                    className="grid gap-[4px] [justify-items:center] text-center p-[26px_12px_14px] border-0 rounded-[inherit] bg-transparent text-[color:inherit] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring"
                    disabled={item.disabled}
                    onClick={() => (onOpen ? onOpen(item) : wissel(item.id))}
                  >
                    <span className="grid place-items-center w-[38px] h-[38px] mb-[4px] rounded-sm bg-surface-3 text-text-2 [.ui-selgrid-card[data-tone='accent']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_14%,_transparent)] [.ui-selgrid-card[data-tone='accent']_&]:text-accent [.ui-selgrid-card[data-tone='green']_&]:bg-[color:color-mix(in_oklab,_var(--green)_14%,_transparent)] [.ui-selgrid-card[data-tone='green']_&]:text-green [.ui-selgrid-card[data-tone='amber']_&]:bg-[color:color-mix(in_oklab,_var(--amber)_16%,_transparent)] [.ui-selgrid-card[data-tone='amber']_&]:text-amber [.ui-selgrid-card[data-tone='red']_&]:bg-[color:color-mix(in_oklab,_var(--red)_14%,_transparent)] [.ui-selgrid-card[data-tone='red']_&]:text-red [.ui-selgrid-card[data-tone='blue']_&]:bg-[color:color-mix(in_oklab,_var(--blue)_14%,_transparent)] [.ui-selgrid-card[data-tone='blue']_&]:text-blue [.ui-selgrid-card[data-tone='violet']_&]:bg-[color:color-mix(in_oklab,_var(--violet)_14%,_transparent)] [.ui-selgrid-card[data-tone='violet']_&]:text-violet">{item.icon ?? <Icon name="folder" size={18} />}</span>
                    <span className="text-sm font-semibold text-text">{item.title}</span>
                    {item.description && <span className="text-[12px] text-text-3">{item.description}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {keuze.length > 0 && (
          <div className="flex items-center justify-center gap-[10px] p-[8px] rounded-full bg-accent text-accent-fg shadow-lg [animation:lui-selgrid-bar_var(--dur)_var(--ease-out)] data-[tone=red]:bg-red data-[tone=red]:text-[color:#fff] data-[tone=violet]:bg-violet data-[tone=violet]:text-[color:#fff] motion-reduce:[animation:none]" data-tone={actionTone} role="region" aria-label="Bulkacties">
            {actions ?? (
              <button
                type="button"
                className="inline-flex items-center gap-[8px] py-[6px] px-[14px] border-0 rounded-full bg-transparent text-[color:inherit] text-sm font-[650] cursor-pointer [transition:background_var(--dur-fast)] hover:bg-[color:rgba(255,_255,_255,_.18)] focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-[2px]"
                onClick={() => {
                  onAction?.(keuze);
                  setKeuze([]);
                }}
              >
                <Icon name="trash" size={15} />
                {actionLabel(keuze.length)}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
);
