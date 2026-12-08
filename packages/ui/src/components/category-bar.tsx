"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { chartColor, formatCompact } from "../lib/chart-utils";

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
    <div ref={ref} className={cn("lui-catbar", `lui-catbar-${size}`, className)} data-interactive={interactive ? "" : undefined} {...rest}>
      {showLabels && (
        <div className="lui-catbar-labels">
          {segmenten.map((segment, index) => (
            <span
              key={index}
              className="lui-catbar-label"
              style={{ width: `${(segment.value / noemer) * 100}%` }}
            >
              <span className="lui-catbar-dot" style={{ background: segment.color ?? chartColor(index) }} />
              <span className="lui-catbar-label-text">{segment.label ?? opmaak(segment.value)}</span>
            </span>
          ))}
        </div>
      )}

      <div className="lui-catbar-track">
        {segmenten.map((segment, index) => {
          const pct = (segment.value / noemer) * 100;
          const pctTekst = `${(Math.round(pct * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
          const naam = `${tekst(segment.label) || opmaak(segment.value)}: ${opmaak(segment.value)} (${pctTekst})`;
          return (
            <span
              key={index}
              className="lui-catbar-segment"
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
                <span className="lui-catbar-tip" aria-hidden="true">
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
            className="lui-catbar-marker"
            style={{ insetInlineStart: `${Math.min(Math.max(marker / noemer, 0), 1) * 100}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      {marker !== undefined && markerLabel ? (
        <div className="lui-catbar-foot">
          <span
            className="lui-catbar-marker-label"
            style={{ insetInlineStart: `${Math.min(Math.max(marker / noemer, 0), 1) * 100}%` }}
          >
            {markerLabel}
          </span>
        </div>
      ) : null}

      {showScale && (
        <div className="lui-catbar-scale">
          <span>0</span>
          <span>{opmaak(noemer / 2)}</span>
          <span>{opmaak(noemer)}</span>
        </div>
      )}
    </div>
  );
});
