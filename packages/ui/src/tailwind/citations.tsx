"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface Citation {
  id: string;
  title: React.ReactNode;
  /** Adres van de bron; maakt het bolletje en de rij klikbaar. */
  url?: string;
  /** Domein of bestandsnaam onder de titel. */
  source?: React.ReactNode;
  /** Het aangehaalde stukje tekst. */
  snippet?: React.ReactNode;
}

interface CitationsContextValue {
  bronnen: Citation[];
  actief: string | null;
  setActief: (id: string | null) => void;
}

const CitationsContext = React.createContext<CitationsContextValue | null>(null);

export interface CitationsProps extends React.HTMLAttributes<HTMLDivElement> {
  sources: Citation[];
  /** De bronnenlijst onderaan verbergen. */
  hideList?: boolean;
  listLabel?: React.ReactNode;
  /** De lijst ingeklapt beginnen. */
  collapsed?: boolean;
}

/**
 * Citations — omhulsel voor tekst met bronverwijzingen. Zet er `CitationMark`
 * in en onderaan verschijnt de bijbehorende lijst; het bolletje en de rij
 * lichten samen op.
 */
export const Citations = React.forwardRef<HTMLDivElement, CitationsProps>(function Citations(
  { sources, hideList, listLabel = "Bronnen", collapsed, className, children, ...rest },
  ref
) {
  const [actief, setActief] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(!collapsed);

  return (
    <CitationsContext.Provider value={{ bronnen: sources, actief, setActief }}>
      <div ref={ref} className={cn("grid gap-[12px]", className)} {...rest}>
        <div className="leading-[1.7] text-text">{children}</div>

        {!hideList && sources.length > 0 && (
          <div className="border-t border-solid border-t-border pt-[10px]">
            <button
              type="button"
              className="flex items-center gap-[8px] p-0 border-0 bg-transparent text-[12.5px] font-[650] text-text-2 cursor-pointer hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
            >
              {listLabel}
              <span className="min-w-[18px] py-[1px] px-[6px] rounded-full bg-surface-3 text-text-3 text-[11px] font-[650] text-center">{sources.length}</span>
              <span className="w-[6px] h-[6px] border-r-[1.5px] border-r-current border-b-[1.5px] border-solid border-b-current [transform:rotate(45deg)_translate(-1px,_-1px)] [transition:transform_var(--dur-fast)] data-[open]:[transform:rotate(225deg)_translate(-1px,_-1px)]" data-open={open ? "" : undefined} aria-hidden="true" />
            </button>

            {open && (
              <ol className="grid gap-[4px] m-[10px_0_0] p-0 list-none [counter-reset:none]">
                {sources.map((bron, index) => {
                  const inhoud = (
                    <>
                      <span className="grid place-items-center flex-none w-[18px] h-[18px] mt-[1px] rounded-full bg-surface-3 text-text-2 text-[10.5px] font-bold [.ui-cites-item[data-active]_&]:bg-accent [.ui-cites-item[data-active]_&]:text-accent-fg">{index + 1}</span>
                      <span className="grid gap-[2px] min-w-0">
                        <span className="text-[13px] font-semibold text-text">{bron.title}</span>
                        {bron.source && <span className="text-[11.5px] text-text-3">{bron.source}</span>}
                        {bron.snippet && <span className="text-[12.5px] text-text-3 leading-[1.5] [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden">{bron.snippet}</span>}
                      </span>
                      {bron.url && <Icon name="externalLink" size={13} className="flex-none mt-[2px] text-text-3" />}
                    </>
                  );
                  return (
                    <li
                      key={bron.id}
                      className="ui-cites-item list-none"
                      data-active={actief === bron.id ? "" : undefined}
                      onMouseEnter={() => setActief(bron.id)}
                      onMouseLeave={() => setActief(null)}
                    >
                      {bron.url ? (
                        <a href={bron.url} target="_blank" rel="noreferrer" className="flex items-start gap-[10px] py-[8px] px-[10px] border border-solid border-transparent rounded-sm text-[color:inherit] no-underline [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] [&a:hover]:bg-surface-2 [&a:hover]:border-border [.ui-cites-item[data-active]_&]:bg-surface-2 [.ui-cites-item[data-active]_&]:border-border">
                          {inhoud}
                        </a>
                      ) : (
                        <span className="flex items-start gap-[10px] py-[8px] px-[10px] border border-solid border-transparent rounded-sm text-[color:inherit] no-underline [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] [&a:hover]:bg-surface-2 [&a:hover]:border-border [.ui-cites-item[data-active]_&]:bg-surface-2 [.ui-cites-item[data-active]_&]:border-border">{inhoud}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </CitationsContext.Provider>
  );
});

export interface CitationMarkProps extends React.HTMLAttributes<HTMLElement> {
  /** Verwijst naar een id uit `sources`. */
  id: string;
}

/**
 * CitationMark — het bolletje in de lopende tekst. Zweven licht de bijhorende
 * rij in de bronnenlijst op, en omgekeerd.
 */
export const CitationMark = React.forwardRef<HTMLElement, CitationMarkProps>(function CitationMark(
  { id, className, ...rest },
  ref
) {
  const context = React.useContext(CitationsContext);
  if (!context) throw new Error("CitationMark moet binnen <Citations> staan.");

  const index = context.bronnen.findIndex((bron) => bron.id === id);
  if (index === -1) return null;
  const bron = context.bronnen[index];

  const inhoud = (
    <>
      {index + 1}
      <span className="absolute bottom-[calc(100%_+_7px)] left-[50%] [transform:translateX(-50%)] z-[3] hidden w-[max-content] max-w-[260px] py-[7px] px-[10px] text-start border border-solid border-border rounded-sm bg-surface shadow-lg text-[12px] font-medium leading-[1.45] text-text pointer-events-none [.ui-cite:hover_&]:grid [.ui-cite:hover_&]:gap-[2px] [.ui-cite:focus-visible_&]:grid [.ui-cite:focus-visible_&]:gap-[2px]" role="tooltip">
        <span className="font-[650]">{bron.title}</span>
        {bron.source && <span className="text-text-3">{bron.source}</span>}
      </span>
    </>
  );

  const gedeeld = {
    className: cn("ui-cite relative inline-grid place-items-center min-w-[16px] h-[16px] py-0 px-[4px] ms-[2px] rounded-full bg-surface-3 text-text-2 text-[10.5px] font-bold leading-[1] [vertical-align:super] no-underline cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-accent hover:text-accent-fg data-[active]:bg-accent data-[active]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring", className),
    "data-active": context.actief === id ? "" : undefined,
    onMouseEnter: () => context.setActief(id),
    onMouseLeave: () => context.setActief(null),
    onFocus: () => context.setActief(id),
    onBlur: () => context.setActief(null),
  };

  if (bron.url) {
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={bron.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Bron ${index + 1}`}
        {...gedeeld}
        {...rest}
      >
        {inhoud}
      </a>
    );
  }

  return (
    <sup ref={ref as React.Ref<HTMLElement>} aria-label={`Bron ${index + 1}`} {...gedeeld} {...rest}>
      {inhoud}
    </sup>
  );
});

export interface UsageQuotaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Wat er al verbruikt is. */
  used: number;
  /** Wat er in totaal mag. */
  limit: number;
  label?: React.ReactNode;
  /** Eenheid achter de getallen, bv. " berichten". */
  unit?: React.ReactNode;
  /** Wanneer de teller weer op nul gaat. */
  resetAt?: Date | string;
  /** Vanaf welk aandeel de balk amber en rood wordt. */
  thresholds?: [number, number];
  /** Compacte regel zonder balk. */
  compact?: boolean;
  formatValue?: (value: number) => string;
  locale?: string;
  /** Knop rechts, bv. "Upgraden". */
  action?: React.ReactNode;
}

/**
 * UsageQuota — hoeveel van een limiet er op is, wanneer hij weer aanvult, en
 * een waarschuwingskleur zodra het krap wordt.
 */
export const UsageQuota = React.forwardRef<HTMLDivElement, UsageQuotaProps>(function UsageQuota(
  {
    used,
    limit,
    label = "Verbruik",
    unit,
    resetAt,
    thresholds = [0.75, 0.92],
    compact,
    formatValue,
    locale = "nl-BE",
    action,
    className,
    ...rest
  },
  ref
) {
  const deel = limit > 0 ? Math.min(Math.max(used / limit, 0), 1) : 0;
  const toon = deel >= thresholds[1] ? "red" : deel >= thresholds[0] ? "amber" : "accent";
  const opmaak = (waarde: number) =>
    formatValue ? formatValue(waarde) : waarde.toLocaleString(locale);

  const reset = React.useMemo(() => {
    if (!resetAt) return null;
    const datum = resetAt instanceof Date ? resetAt : new Date(resetAt);
    if (Number.isNaN(datum.getTime())) return null;
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(datum);
  }, [resetAt, locale]);

  return (
    <div
      ref={ref}
      className={cn("[--lui-quota-color:var(--accent)] grid gap-[7px] w-full data-[tone=amber]:[--lui-quota-color:var(--amber)] data-[tone=red]:[--lui-quota-color:var(--red)]", compact && "", className)}
      data-tone={toon}
      {...rest}
    >
      <div className="flex items-baseline justify-between gap-[12px]">
        <span className="text-sm text-text-2 font-[550]">{label}</span>
        <span className="text-sm font-[650] text-[color:var(--lui-quota-color)] tabular-nums">
          {opmaak(used)} / {opmaak(limit)}
          {unit}
        </span>
      </div>

      {!compact && (
        <div
          className="h-[7px] rounded-full bg-surface-3 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={used}
          aria-label={typeof label === "string" ? label : undefined}
        >
          <span className="block h-full rounded-full bg-[color:var(--lui-quota-color)] [transition:width_var(--dur-slow)_var(--ease),_background_var(--dur)_var(--ease)] motion-reduce:[transition:none]" style={{ width: `${deel * 100}%` }} />
        </div>
      )}

      {(reset || action) && (
        <div className="flex items-center justify-between gap-[10px]">
          {reset && (
            <span className="inline-flex items-center gap-[6px] text-xs text-text-3">
              <Icon name="refresh" size={13} />
              Vult aan op {reset}
            </span>
          )}
          {action}
        </div>
      )}
    </div>
  );
});
