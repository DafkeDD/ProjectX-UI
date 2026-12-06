"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface LiveSearchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "onSubmit"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Waarin gezocht wordt; het aantal treffers verschijnt in een chip boven het veld. */
  items?: string[];
  /** Of tel zelf: geeft het aantal treffers voor een zoekterm. */
  count?: (query: string) => number;
  /** Enter: krijgt de zoekterm en het aantal treffers. */
  onSubmit?: (query: string, matches: number) => void;
  /** Naam van de knop en het veld. */
  label?: string;
  matchesLabel?: (count: number) => React.ReactNode;
  foundLabel?: (count: number) => React.ReactNode;
  clearLabel?: string;
  /** Breedte van het open veld in px. */
  width?: number;
  tone?: "green" | "accent" | "blue";
}

/**
 * LiveSearch — een rond vergrootglas dat openschuift tot een zoekveld. Tijdens het typen toont
 * een chip het aantal treffers; Enter bevestigt met "3 gevonden".
 */
export const LiveSearch = React.forwardRef<HTMLInputElement, LiveSearchProps>(function LiveSearch(
  {
    value,
    defaultValue = "",
    onValueChange,
    items = [],
    count,
    onSubmit,
    label = "Zoeken",
    matchesLabel = (n) => `${n} ${n === 1 ? "resultaat" : "resultaten"}`,
    foundLabel = (n) => `${n} gevonden`,
    clearLabel = "Zoekterm wissen",
    placeholder = "Zoek…",
    width = 280,
    tone = "green",
    className,
    style,
    ...rest
  },
  ref
) {
  const [query, setQuery] = useControllableState<string>({ value, defaultValue, onChange: onValueChange });
  const [open, setOpen] = React.useState(Boolean(defaultValue || value));
  const [gevonden, setGevonden] = React.useState<number | null>(null);
  const invoer = React.useRef<HTMLInputElement>(null);
  const knop = React.useRef<HTMLButtonElement>(null);
  const terug = React.useRef<number | undefined>(undefined);
  React.useImperativeHandle(ref, () => invoer.current as HTMLInputElement);
  React.useEffect(() => () => window.clearTimeout(terug.current), []);

  const term = query.trim().toLowerCase();
  const treffers = !term ? 0 : count ? count(term) : items.filter((item) => item.toLowerCase().includes(term)).length;

  function openen() {
    setOpen(true);
    window.requestAnimationFrame(() => invoer.current?.focus());
  }
  function sluiten() {
    setOpen(false);
    window.requestAnimationFrame(() => knop.current?.focus());
  }

  const state = gevonden !== null ? "found" : open ? "open" : "closed";

  return (
    <div
      className={cn("lui-livesearch", `lui-livesearch-${tone}`, className)}
      data-state={state}
      style={{ ...style, ["--lui-livesearch-w" as string]: `${width}px` }}
    >
      {open && term && gevonden === null && (
        <span className="lui-livesearch-chip" aria-hidden="true">
          <span className="lui-livesearch-dot" />
          {matchesLabel(treffers)}
        </span>
      )}
      {state === "closed" && (
        <button ref={knop} type="button" className="lui-livesearch-toggle" aria-label={label} onClick={openen}>
          <Icon name="search" size={18} />
        </button>
      )}
      {state === "open" && (
        <div className="lui-livesearch-field">
          <Icon name="search" size={17} className="lui-livesearch-icon" />
          <input
            ref={invoer}
            type="search"
            // Openen via de knop: meteen typen moet lukken, ook de eerste letter.
            autoFocus
            className="lui-livesearch-input"
            aria-label={label}
            placeholder={placeholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && term) {
                event.preventDefault();
                onSubmit?.(query.trim(), treffers);
                setGevonden(treffers);
                terug.current = window.setTimeout(() => {
                  setGevonden(null);
                  window.requestAnimationFrame(() => invoer.current?.focus());
                }, 1800);
              }
              if (event.key === "Escape") {
                event.preventDefault();
                if (query) setQuery("");
                else sluiten();
              }
            }}
            onBlur={(event) => {
              if (!query && !event.currentTarget.parentElement?.contains(event.relatedTarget as Node)) setOpen(false);
            }}
            {...rest}
          />
          {query && (
            <button
              type="button"
              className="lui-livesearch-clear"
              aria-label={clearLabel}
              onClick={() => {
                setQuery("");
                invoer.current?.focus();
              }}
            >
              <Icon name="x" size={14} />
            </button>
          )}
        </div>
      )}
      {state === "found" && (
        <span className="lui-livesearch-found">
          <Icon name="check" size={16} />
          {foundLabel(gevonden ?? 0)}
        </span>
      )}
      <span className="lui-sr-only" role="status" aria-live="polite">
        {gevonden !== null ? foundLabel(gevonden) : term ? matchesLabel(treffers) : ""}
      </span>
    </div>
  );
});
