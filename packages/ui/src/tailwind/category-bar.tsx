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
  "track": "relative flex gap-[2px] h-[var(--lui-catbar-h)] rounded-full bg-surface-3 [animation:lui-wipe_.9s_var(--ease-out)_both] [.ui-catbar[data-interactive]_&]:[animation-fill-mode:backwards]",
  "segment": "h-full rounded-full first:[border-start-start-radius:var(--r-full)] first:[border-end-start-radius:var(--r-full)] motion-reduce:[transition:none] [transition:width_var(--dur-slow)_var(--ease-out),_filter_var(--dur-fast)] hover:[filter:brightness(1.12)_saturate(1.1)] [&[tabindex]]:relative [&[tabindex]]:cursor-default [&[tabindex]]:outline-none [&[tabindex]:focus-visible]:shadow-ring data-[active]:[filter:brightness(1.08)]",
  "marker": "absolute top-[50%] z-[1] w-[3px] h-[calc(var(--lui-catbar-h)_+_14px)] [transform:translate(-50%,_-50%)] bg-text rounded-full shadow-[0_0_0_2px_var(--surface)] after:content-[''] after:absolute after:left-[50%] after:top-[-5px] after:w-[8px] after:h-[8px] after:[transform:translateX(-50%)] after:bg-text after:rounded-full after:shadow-[0_0_0_2px_var(--surface)] [animation:lui-overlay-in_.3s_var(--ease)_.8s_both]",
  "foot": "relative h-[15px] mt-[4px]",
  "marker-label": "absolute top-0 [transform:translateX(-50%)] text-xs text-text-3 whitespace-nowrap",
  "scale": "flex justify-between text-xs text-text-3 tabular-nums",
  "tip": "absolute left-[50%] bottom-[calc(100%_+_8px)] z-[5] [translate:-50%_0] grid gap-[2px] w-[max-content] max-w-[220px] py-[8px] px-[10px] border border-solid border-border rounded-md bg-surface text-text shadow-md text-[12px] leading-[1.4] pointer-events-none [animation:lui-catbar-tip_.18s_var(--ease-out)] [&_span]:text-text-2",
};

export interface CategoryBarSegment {
  /** Grootte van het segment; wordt omgerekend naar een percentage. */
  value: number;
  label?: React.ReactNode;
  color?: string;
  /** Extra uitleg in de tooltip (met interactive). */
  description?: React.ReactNode;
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
  /** Segmenten krijgen een tooltip bij hover of focus, en zijn met Tab bereikbaar. */
  interactive?: boolean;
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
    interactive,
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
  const [tip, setTip] = React.useState<number | null>(null);
  const tekst = (n: React.ReactNode) => (typeof n === "string" || typeof n === "number" ? String(n) : "");

  return (
    <div ref={ref} className={cn("ui-catbar [--lui-catbar-h:10px] grid gap-[7px] w-full", `${KLASSEN_CATBAR[String(size)] ?? ""}`, className)} data-interactive={interactive ? "" : undefined} {...rest}>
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

      <div className="relative flex gap-[2px] h-[var(--lui-catbar-h)] rounded-full bg-surface-3 [animation:lui-wipe_.9s_var(--ease-out)_both] [.ui-catbar[data-interactive]_&]:[animation-fill-mode:backwards]">
        {segmenten.map((segment, index) => {
          const pct = (segment.value / noemer) * 100;
          const pctTekst = `${(Math.round(pct * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
          const naam = `${tekst(segment.label) || opmaak(segment.value)}: ${opmaak(segment.value)} (${pctTekst})`;
          return (
            <span
              key={index}
              className="h-full rounded-full first:[border-start-start-radius:var(--r-full)] first:[border-end-start-radius:var(--r-full)] motion-reduce:[transition:none] [transition:width_var(--dur-slow)_var(--ease-out),_filter_var(--dur-fast)] hover:[filter:brightness(1.12)_saturate(1.1)] [&[tabindex]]:relative [&[tabindex]]:cursor-default [&[tabindex]]:outline-none [&[tabindex]:focus-visible]:shadow-ring data-[active]:[filter:brightness(1.08)]"
              style={{ width: `${pct}%`, background: segment.color ?? chartColor(index) }}
              title={interactive || segment.label ? undefined : opmaak(segment.value)}
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? "img" : undefined}
              aria-label={interactive ? naam : undefined}
              data-active={interactive && tip === index ? "" : undefined}
              onPointerEnter={interactive ? () => setTip(index) : undefined}
              onPointerLeave={interactive ? () => setTip(null) : undefined}
              onFocus={interactive ? () => setTip(index) : undefined}
              onBlur={interactive ? () => setTip(null) : undefined}
            >
              {interactive && tip === index && (
                <span className="absolute left-[50%] bottom-[calc(100%_+_8px)] z-[5] [translate:-50%_0] grid gap-[2px] w-[max-content] max-w-[220px] py-[8px] px-[10px] border border-solid border-border rounded-md bg-surface text-text shadow-md text-[12px] leading-[1.4] pointer-events-none [animation:lui-catbar-tip_.18s_var(--ease-out)] [&_span]:text-text-2" aria-hidden="true">
                  <strong>
                    {segment.label ?? opmaak(segment.value)}: {pctTekst}
                  </strong>
                  {segment.description && <span>{segment.description}</span>}
                </span>
              )}
            </span>
          );
        })}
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
