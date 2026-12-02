"use client";
import * as React from "react";
import { cn } from "./tw";
import { chartColor, formatCompact } from "./chart-utils";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_CATBAR: Record<string, string> = {
  "sm": "[--lui-catbar-h:6px]",
  "lg": "[--lui-catbar-h:14px]",
  "labels": "flex gap-0",
  "label": "flex items-center gap-[6px] min-w-0 pe-[10px] text-sm text-text-2",
  "dot": "flex-none w-[8px] h-[8px] rounded-[2px]",
  "label-text": "overflow-hidden text-ellipsis whitespace-nowrap",
  "track": "relative flex gap-[2px] h-[var(--lui-catbar-h)] rounded-full bg-surface-3 [animation:lui-wipe_.9s_var(--ease-out)_both]",
  "segment": "h-full rounded-full first:[border-start-start-radius:var(--r-full)] first:[border-end-start-radius:var(--r-full)] motion-reduce:[transition:none] [transition:width_var(--dur-slow)_var(--ease-out),_filter_var(--dur-fast)] hover:[filter:brightness(1.12)_saturate(1.1)]",
  "marker": "absolute top-[50%] z-[1] w-[3px] h-[calc(var(--lui-catbar-h)_+_14px)] [transform:translate(-50%,_-50%)] bg-text rounded-full shadow-[0_0_0_2px_var(--surface)] after:content-[''] after:absolute after:left-[50%] after:top-[-5px] after:w-[8px] after:h-[8px] after:[transform:translateX(-50%)] after:bg-text after:rounded-full after:shadow-[0_0_0_2px_var(--surface)] [animation:lui-overlay-in_.3s_var(--ease)_.8s_both]",
  "foot": "relative h-[15px] mt-[4px]",
  "marker-label": "absolute top-0 [transform:translateX(-50%)] text-xs text-text-3 whitespace-nowrap",
  "scale": "flex justify-between text-xs text-text-3 tabular-nums",
};

export interface CategoryBarSegment {
  /** Grootte van het segment; wordt omgerekend naar een percentage. */
  value: number;
  label?: React.ReactNode;
  color?: string;
}

export interface CategoryBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Segmenten als getallen of als objecten met label en kleur. */
  data: Array<CategoryBarSegment | number>;
  /** Wijzer op een waarde binnen het totaal. */
  marker?: number;
  markerLabel?: React.ReactNode;
  /** Schaalverdeling onder de balk. */
  showScale?: boolean;
  /** Labels boven de balk met hun aandeel. */
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  formatValue?: (value: number) => string;
  /** Totaal waartegen gerekend wordt; standaard de som van de segmenten. */
  total?: number;
}

/**
 * CategoryBar — één balk die in gekleurde stukken is verdeeld, met een
 * optionele wijzer. Handig voor budgetten, statusverdelingen en drempels.
 */
export const CategoryBar = React.forwardRef<HTMLDivElement, CategoryBarProps>(function CategoryBar(
  {
    data,
    marker,
    markerLabel,
    showScale,
    showLabels,
    size = "md",
    formatValue,
    total,
    className,
    ...rest
  },
  ref
) {
  const segmenten: CategoryBarSegment[] = data.map((item) =>
    typeof item === "number" ? { value: item } : item
  );
  const som = total ?? segmenten.reduce((totaal, segment) => totaal + segment.value, 0);
  const noemer = som || 1;
  const opmaak = (waarde: number) => (formatValue ? formatValue(waarde) : formatCompact(waarde));

  return (
    <div ref={ref} className={cn("[--lui-catbar-h:10px] grid gap-[7px] w-full", `${KLASSEN_CATBAR[String(size)] ?? ""}`, className)} {...rest}>
      {showLabels && (
        <div className="flex gap-0">
          {segmenten.map((segment, index) => (
            <span
              key={index}
              className="flex items-center gap-[6px] min-w-0 pe-[10px] text-sm text-text-2"
              style={{ width: `${(segment.value / noemer) * 100}%` }}
            >
              <span className="flex-none w-[8px] h-[8px] rounded-[2px]" style={{ background: segment.color ?? chartColor(index) }} />
              <span className="overflow-hidden text-ellipsis whitespace-nowrap">{segment.label ?? opmaak(segment.value)}</span>
            </span>
          ))}
        </div>
      )}

      <div className="relative flex gap-[2px] h-[var(--lui-catbar-h)] rounded-full bg-surface-3 [animation:lui-wipe_.9s_var(--ease-out)_both]">
        {segmenten.map((segment, index) => (
          <span
            key={index}
            className="h-full rounded-full first:[border-start-start-radius:var(--r-full)] first:[border-end-start-radius:var(--r-full)] motion-reduce:[transition:none] [transition:width_var(--dur-slow)_var(--ease-out),_filter_var(--dur-fast)] hover:[filter:brightness(1.12)_saturate(1.1)]"
            style={{
              width: `${(segment.value / noemer) * 100}%`,
              background: segment.color ?? chartColor(index),
            }}
            title={segment.label ? undefined : opmaak(segment.value)}
          />
        ))}
        {marker !== undefined && (
          <span
            className="absolute top-[50%] z-[1] w-[3px] h-[calc(var(--lui-catbar-h)_+_14px)] [transform:translate(-50%,_-50%)] bg-text rounded-full shadow-[0_0_0_2px_var(--surface)] after:content-[''] after:absolute after:left-[50%] after:top-[-5px] after:w-[8px] after:h-[8px] after:[transform:translateX(-50%)] after:bg-text after:rounded-full after:shadow-[0_0_0_2px_var(--surface)] [animation:lui-overlay-in_.3s_var(--ease)_.8s_both]"
            style={{ insetInlineStart: `${Math.min(Math.max(marker / noemer, 0), 1) * 100}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      {marker !== undefined && markerLabel ? (
        <div className="relative h-[15px] mt-[4px]">
          <span
            className="absolute top-0 [transform:translateX(-50%)] text-xs text-text-3 whitespace-nowrap"
            style={{ insetInlineStart: `${Math.min(Math.max(marker / noemer, 0), 1) * 100}%` }}
          >
            {markerLabel}
          </span>
        </div>
      ) : null}

      {showScale && (
        <div className="flex justify-between text-xs text-text-3 tabular-nums">
          <span>0</span>
          <span>{opmaak(noemer / 2)}</span>
          <span>{opmaak(noemer)}</span>
        </div>
      )}
    </div>
  );
});
