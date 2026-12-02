"use client";
import * as React from "react";
import { cn } from "./tw";
import { chartColor, formatCompact } from "./chart-utils";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_BARLIST: Record<string, string> = {
  "row": "flex items-center gap-[14px] [animation:lui-rise_.4s_var(--ease-out)_backwards] [animation-delay:calc(var(--i,_0)_*_60ms)]",
  "track": "ui-barlist-track relative flex-1 min-w-0 flex items-center h-[calc(30px_*_var(--density))] py-0 px-[10px] border-0 rounded-xs bg-transparent text-start no-underline text-[color:inherit] overflow-hidden [.ui-barlist-sm_&]:h-[calc(24px_*_var(--density))] [.ui-barlist-sm_&]:px-[8px] [&a]:cursor-pointer [&button]:cursor-pointer [&a:focus-visible]:outline-none [&a:focus-visible]:shadow-ring [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring",
  "label": "[a.ui-barlist-track:hover_&]:text-accent [button.ui-barlist-track:hover_&]:text-accent relative flex items-center gap-[7px] min-w-0 text-sm text-text overflow-hidden text-ellipsis whitespace-nowrap [transition:color_var(--dur-fast)]",
  "fill": "absolute [inset-block:0] start-0 rounded-xs opacity-[.22] [transition:width_var(--dur-slow)_var(--ease-out)] motion-reduce:[transition:none] [transform-origin:left] [animation:lui-fill-x_.7s_var(--ease-out)_both] [animation-delay:calc(var(--i,_0)_*_60ms)] [[dir='rtl']_&]:[transform-origin:right]",
  "value": "flex-none text-sm font-[650] text-text-2 tabular-nums",
  "sm": "ui-barlist-sm",
};

export interface BarListItem {
  label: string;
  value: number;
  /** Maakt de rij klikbaar als link. */
  href?: string;
  icon?: React.ReactNode;
  color?: string;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  data: BarListItem[];
  /** Hoogste waarde eerst. */
  sorted?: boolean;
  /** Alleen de eerste n rijen tonen. */
  limit?: number;
  /** Eigen maximum voor de balkbreedte; standaard de hoogste waarde. */
  max?: number;
  formatValue?: (value: number) => string;
  /** Eén kleur voor alle balken in plaats van het palet. */
  color?: string;
  /** Kleur per rij uit het palet in plaats van één kleur. */
  multicolor?: boolean;
  size?: "sm" | "md";
  onSelect?: (item: BarListItem, index: number) => void;
  emptyLabel?: React.ReactNode;
}

/**
 * BarList — rangschikking als horizontale balken met het label erin.
 * De klassieke "top 10": pagina's, bronnen, landen, foutmeldingen.
 */
export const BarList = React.forwardRef<HTMLDivElement, BarListProps>(function BarList(
  {
    data,
    sorted = true,
    limit,
    max,
    formatValue,
    color = "var(--chart-1)",
    multicolor,
    size = "md",
    onSelect,
    emptyLabel = "Geen gegevens",
    className,
    ...rest
  },
  ref
) {
  const rijen = React.useMemo(() => {
    const kopie = sorted ? [...data].sort((a, b) => b.value - a.value) : data;
    return limit ? kopie.slice(0, limit) : kopie;
  }, [data, sorted, limit]);

  const hoogste = max ?? Math.max(...rijen.map((rij) => rij.value), 1);
  const opmaak = (waarde: number) => (formatValue ? formatValue(waarde) : formatCompact(waarde));

  if (rijen.length === 0) {
    return (
      <div ref={ref} className={cn("flex flex-col gap-[6px] w-full", className)} {...rest}>
        <div className="grid place-items-center min-h-[120px] text-text-3 text-sm">{emptyLabel}</div>
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("flex flex-col gap-[6px] w-full", `${KLASSEN_BARLIST[String(size)] ?? ""}`, className)} {...rest}>
      {rijen.map((rij, index) => {
        const breedte = `${Math.max((rij.value / hoogste) * 100, 1.5)}%`;
        const kleur = rij.color ?? (multicolor ? chartColor(index) : color);
        const klikbaar = Boolean(rij.href || onSelect);

        const inhoud = (
          <>
            <span className="absolute [inset-block:0] start-0 rounded-xs opacity-[.22] [transition:width_var(--dur-slow)_var(--ease-out)] motion-reduce:[transition:none] [transform-origin:left] [animation:lui-fill-x_.7s_var(--ease-out)_both] [animation-delay:calc(var(--i,_0)_*_60ms)] [[dir='rtl']_&]:[transform-origin:right]" style={{ width: breedte, background: kleur }} aria-hidden="true" />
            <span className="[a.ui-barlist-track:hover_&]:text-accent [button.ui-barlist-track:hover_&]:text-accent relative flex items-center gap-[7px] min-w-0 text-sm text-text overflow-hidden text-ellipsis whitespace-nowrap [transition:color_var(--dur-fast)]">
              {rij.icon}
              {rij.label}
            </span>
          </>
        );

        return (
          <div className="flex items-center gap-[14px] [animation:lui-rise_.4s_var(--ease-out)_backwards] [animation-delay:calc(var(--i,_0)_*_60ms)]" key={`${rij.label}-${index}`} style={{ "--i": index } as React.CSSProperties}>
            {rij.href ? (
              <a className="ui-barlist-track relative flex-1 min-w-0 flex items-center h-[calc(30px_*_var(--density))] py-0 px-[10px] border-0 rounded-xs bg-transparent text-start no-underline text-[color:inherit] overflow-hidden [.ui-barlist-sm_&]:h-[calc(24px_*_var(--density))] [.ui-barlist-sm_&]:px-[8px] [&a]:cursor-pointer [&button]:cursor-pointer [&a:focus-visible]:outline-none [&a:focus-visible]:shadow-ring [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring" href={rij.href}>
                {inhoud}
              </a>
            ) : klikbaar ? (
              <button type="button" className="ui-barlist-track relative flex-1 min-w-0 flex items-center h-[calc(30px_*_var(--density))] py-0 px-[10px] border-0 rounded-xs bg-transparent text-start no-underline text-[color:inherit] overflow-hidden [.ui-barlist-sm_&]:h-[calc(24px_*_var(--density))] [.ui-barlist-sm_&]:px-[8px] [&a]:cursor-pointer [&button]:cursor-pointer [&a:focus-visible]:outline-none [&a:focus-visible]:shadow-ring [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring" onClick={() => onSelect?.(rij, index)}>
                {inhoud}
              </button>
            ) : (
              <div className="ui-barlist-track relative flex-1 min-w-0 flex items-center h-[calc(30px_*_var(--density))] py-0 px-[10px] border-0 rounded-xs bg-transparent text-start no-underline text-[color:inherit] overflow-hidden [.ui-barlist-sm_&]:h-[calc(24px_*_var(--density))] [.ui-barlist-sm_&]:px-[8px] [&a]:cursor-pointer [&button]:cursor-pointer [&a:focus-visible]:outline-none [&a:focus-visible]:shadow-ring [&button:focus-visible]:outline-none [&button:focus-visible]:shadow-ring">{inhoud}</div>
            )}
            <span className="flex-none text-sm font-[650] text-text-2 tabular-nums">{opmaak(rij.value)}</span>
          </div>
        );
      })}
    </div>
  );
});
