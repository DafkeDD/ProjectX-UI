"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_LIVESEARCH: Record<string, string> = {
  "accent": "[--lui-livesearch-tone:var(--accent)]",
  "blue": "[--lui-livesearch-tone:var(--blue)]",
  "toggle": "h-[46px] rounded-full shadow-xs text-sm font-semibold grid place-items-center w-[46px] p-0 cursor-pointer bg-surface-2 text-text-2 border border-solid border-border [transition:color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:text-text active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring",
  "field": "h-[46px] rounded-full shadow-xs text-sm font-semibold flex items-center gap-[10px] w-[min(var(--lui-livesearch-w),_100%)] p-[0_8px_0_16px] bg-surface-2 border border-solid border-border [animation:lui-livesearch-open_var(--dur-slow)_var(--ease-pop)] focus-within:border-accent-border focus-within:shadow-ring",
  "found": "h-[46px] rounded-full shadow-xs text-sm font-semibold inline-flex items-center gap-[8px] py-0 px-[22px] bg-[color:var(--lui-livesearch-tone)] text-text-inv [animation:lui-livesearch-pop_.45s_var(--ease-pop)]",
  "clear": "focus-visible:outline-none focus-visible:shadow-ring grid place-items-center flex-none w-[26px] h-[26px] p-0 border-0 rounded-full bg-surface-3 text-text-2 cursor-pointer",
  "icon": "flex-none text-text-3",
  "input": "flex-1 min-w-0 h-full border-0 outline-none bg-transparent font-medium text-text placeholder:text-text-3 [&::-webkit-search-cancel-button]:hidden",
  "chip": "absolute bottom-[calc(100%_+_8px)] right-[8px] inline-flex items-center gap-[6px] py-[4px] px-[11px] rounded-full bg-surface border border-solid border-border shadow-sm text-xs font-semibold whitespace-nowrap [animation:lui-livesearch-chip_var(--dur-slow)_var(--ease-pop)]",
  "dot": "w-[6px] h-[6px] rounded-full bg-[color:var(--lui-livesearch-tone)]",
};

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
      className={cn("[--lui-livesearch-tone:var(--green)] relative inline-flex justify-center items-center min-h-[46px] motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_LIVESEARCH[String(tone)] ?? ""}`, className)}
      data-state={state}
      style={{ ...style, ["--lui-livesearch-w" as string]: `${width}px` }}
    >
      {open && term && gevonden === null && (
        <span className="absolute bottom-[calc(100%_+_8px)] right-[8px] inline-flex items-center gap-[6px] py-[4px] px-[11px] rounded-full bg-surface border border-solid border-border shadow-sm text-xs font-semibold whitespace-nowrap [animation:lui-livesearch-chip_var(--dur-slow)_var(--ease-pop)]" aria-hidden="true">
          <span className="w-[6px] h-[6px] rounded-full bg-[color:var(--lui-livesearch-tone)]" />
          {matchesLabel(treffers)}
        </span>
      )}
      {state === "closed" && (
        <button ref={knop} type="button" className="h-[46px] rounded-full shadow-xs text-sm font-semibold grid place-items-center w-[46px] p-0 cursor-pointer bg-surface-2 text-text-2 border border-solid border-border [transition:color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:text-text active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring" aria-label={label} onClick={openen}>
          <Icon name="search" size={18} />
        </button>
      )}
      {state === "open" && (
        <div className="h-[46px] rounded-full shadow-xs text-sm font-semibold flex items-center gap-[10px] w-[min(var(--lui-livesearch-w),_100%)] p-[0_8px_0_16px] bg-surface-2 border border-solid border-border [animation:lui-livesearch-open_var(--dur-slow)_var(--ease-pop)] focus-within:border-accent-border focus-within:shadow-ring">
          <Icon name="search" size={17} className="flex-none text-text-3" />
          <input
            ref={invoer}
            type="search"
            // Openen via de knop: meteen typen moet lukken, ook de eerste letter.
            autoFocus
            className="flex-1 min-w-0 h-full border-0 outline-none bg-transparent font-medium text-text placeholder:text-text-3 [&::-webkit-search-cancel-button]:hidden"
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
              className="focus-visible:outline-none focus-visible:shadow-ring grid place-items-center flex-none w-[26px] h-[26px] p-0 border-0 rounded-full bg-surface-3 text-text-2 cursor-pointer"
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
        <span className="h-[46px] rounded-full shadow-xs text-sm font-semibold inline-flex items-center gap-[8px] py-0 px-[22px] bg-[color:var(--lui-livesearch-tone)] text-text-inv [animation:lui-livesearch-pop_.45s_var(--ease-pop)]">
          <Icon name="check" size={16} />
          {foundLabel(gevonden ?? 0)}
        </span>
      )}
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">
        {gevonden !== null ? foundLabel(gevonden) : term ? matchesLabel(treffers) : ""}
      </span>
    </div>
  );
});
