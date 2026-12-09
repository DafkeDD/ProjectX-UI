"use client";
import * as React from "react";
import { cn } from "./tw";

export interface DotMatrixProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Eén waarde per bolletje, bv. omzet per dag. */
  data: number[];
  /** Aantal kolommen; de rijen volgen vanzelf. */
  columns?: number;
  /** Hoogste waarde voor de schaal; standaard het maximum van data. */
  max?: number;
  /** Aantal kleurtrappen (zonder de lege). */
  levels?: number;
  /** Naam voor schermlezers, bv. "Omzet september". */
  label: string;
  /** Opmaak van een waarde in de tooltip en de samenvatting. */
  format?: (value: number) => string;
  /** Tekst bij een bolletje in de tooltip; krijgt de index. */
  itemLabel?: (index: number) => string;
  size?: "sm" | "md" | "lg";
}

/**
 * DotMatrix — een raster van bolletjes waarvan de kleur de waarde toont, zoals omzet per dag.
 * Hover of pijltoetsen tonen de waarde van één bolletje. Effen kleurtrappen, geen gloed.
 */
export const DotMatrix = React.forwardRef<HTMLDivElement, DotMatrixProps>(function DotMatrix(
  { data, columns = 31, max, levels = 4, label, format = (v) => v.toLocaleString("nl-BE"), itemLabel = (i) => `Dag ${i + 1}`, size = "md", className, style, ...rest },
  ref
) {
  const top = max ?? Math.max(0, ...data);
  const [actief, setActief] = React.useState<number | null>(null);
  const niveau = (v: number) => (v <= 0 || top <= 0 ? 0 : Math.max(1, Math.min(levels, Math.ceil((v / top) * levels))));
  const totaal = data.reduce((a, b) => a + b, 0);

  return (
    <div
      ref={ref}
      className={cn("[--lui-dm-dot:7px] [--lui-dm-gap:3px] [--lui-dm-kleur:var(--green)] relative inline-grid gap-[6px] data-[size=sm]:[--lui-dm-dot:5px] data-[size=sm]:[--lui-dm-gap:2px] data-[size=lg]:[--lui-dm-dot:10px] data-[size=lg]:[--lui-dm-gap:4px]", className)}
      data-size={size}
      role="group"
      aria-label={`${label}: totaal ${format(totaal)}`}
      style={{ ...style, ["--lui-dm-cols" as string]: columns }}
      {...rest}
    >
      <div
        className="grid grid-cols-[repeat(var(--lui-dm-cols,_31),_var(--lui-dm-dot))] gap-[var(--lui-dm-gap)] rounded-xs outline-none focus-visible:shadow-ring [&_i]:block [&_i]:w-[var(--lui-dm-dot)] [&_i]:h-[var(--lui-dm-dot)] [&_i]:rounded-full [&_i]:bg-[color:color-mix(in_srgb,_var(--lui-dm-kleur)_12%,_transparent)] [&_i]:[transition:transform_var(--dur-fast)_var(--ease-pop),_background_var(--dur)_var(--ease)] [&_i[data-level='1']]:bg-[color:color-mix(in_srgb,_var(--lui-dm-kleur)_35%,_transparent)] [&_i[data-level='2']]:bg-[color:color-mix(in_srgb,_var(--lui-dm-kleur)_58%,_transparent)] [&_i[data-level='3']]:bg-[color:color-mix(in_srgb,_var(--lui-dm-kleur)_80%,_transparent)] [&_i[data-level='4']]:bg-[color:var(--lui-dm-kleur)] [&_i[data-level='5']]:bg-[color:var(--lui-dm-kleur)] [&_i[data-level='6']]:bg-[color:var(--lui-dm-kleur)] [&_i[data-active]]:[transform:scale(1.6)] [&_i[data-active]]:bg-text motion-reduce:[&_i]:[transition:none]"
        tabIndex={0}
        role="img"
        aria-label={actief !== null ? `${itemLabel(actief)}: ${format(data[actief])}` : `${label}, ${data.length} waarden. Pijltoetsen tonen elke waarde.`}
        onKeyDown={(event) => {
          const stap = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -Infinity, End: Infinity }[event.key];
          if (stap === undefined) return;
          event.preventDefault();
          const nu = actief ?? -1;
          const volgende = stap === -Infinity ? 0 : stap === Infinity ? data.length - 1 : Math.min(data.length - 1, Math.max(0, nu + stap));
          setActief(volgende);
        }}
        onBlur={() => setActief(null)}
        onPointerLeave={() => setActief(null)}
      >
        {data.map((v, i) => (
          <i
            key={i}
            data-level={niveau(v)}
            data-active={actief === i ? "" : undefined}
            onPointerEnter={() => setActief(i)}
          />
        ))}
      </div>
      <span className="flex items-baseline gap-[8px] min-h-[18px] text-[12px] text-text-3 opacity-[0] [transition:opacity_var(--dur-fast)_var(--ease)] data-[show]:opacity-[1] [&_strong]:text-text [&_strong]:tabular-nums" aria-live="polite" data-show={actief !== null ? "" : undefined}>
        {actief !== null && (
          <>
            <span>{itemLabel(actief)}</span>
            <strong>{format(data[actief])}</strong>
          </>
        )}
      </span>
    </div>
  );
});
