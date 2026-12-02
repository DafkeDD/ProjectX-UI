"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Kbd } from "./kbd";
import { sneltoetsLabel, useControllableState, useIsMac, useOutsideClick } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SEARCHFIELD: Record<string, string> = {
  "sm": "[--lui-sf-h:calc(34px_*_var(--density))] text-[13px]",
  "lg": "[--lui-sf-h:calc(48px_*_var(--density))] text-md",
  "box": "ui-searchfield-box relative flex items-center gap-[8px] h-[var(--lui-sf-h)] p-[0_8px_0_4px] border border-solid border-border-strong rounded-md bg-surface text-text [transition:border-color_var(--dur-fast),_box-shadow_var(--dur),_transform_var(--dur)_var(--ease-out),_width_var(--dur-slow)_var(--ease-out),_padding_var(--dur-slow)_var(--ease-out),_border-radius_var(--dur-slow)_var(--ease-out)] focus-within:border-accent focus-within:shadow-[var(--ring),_0_8px_22px_color-mix(in_oklab,_var(--accent)_14%,_transparent)] focus-within:[transform:translateY(-1px)] data-[panel]:[transform:none] [.ui-searchfield-expandable_&]:w-[calc(var(--lui-sf-h)_+_4px)] [.ui-searchfield-expandable_&]:p-0 [.ui-searchfield-expandable_&]:overflow-visible [.ui-searchfield-expandable_&]:border-accent [.ui-searchfield-expandable_&]:rounded-full [.ui-searchfield-expandable_&]:justify-center [.ui-searchfield-expandable_&]:gap-0 [.ui-searchfield-expandable[data-open]_&]:w-[var(--lui-sf-open)] [.ui-searchfield-expandable[data-open]_&]:p-[0_8px_0_4px] [.ui-searchfield-expandable[data-open]_&]:justify-start [.ui-searchfield-expandable[data-open]_&]:gap-[8px] [.ui-searchfield-expandable[data-open]_&]:shadow-[0_0_0_4px_color-mix(in_oklab,_var(--accent)_12%,_transparent),_0_10px_28px_color-mix(in_oklab,_var(--accent)_18%,_transparent)] motion-reduce:[transition:none] motion-reduce:[animation:none] motion-reduce:focus-within:[transform:none]",
  "icon": "grid place-items-center flex-none w-[calc(var(--lui-sf-h)_-_10px)] h-[calc(var(--lui-sf-h)_-_10px)] p-0 border-0 rounded-full bg-transparent text-text-3 cursor-text [.ui-searchfield-box:focus-within_&]:text-accent [.ui-searchfield-expandable_&]:w-full [.ui-searchfield-expandable_&]:h-full [.ui-searchfield-expandable_&]:text-accent [.ui-searchfield-expandable_&]:cursor-pointer [.ui-searchfield-expandable_&]:[&:hover:not(:disabled)]:bg-[color:color-mix(in_oklab,_var(--accent)_9%,_transparent)] [.ui-searchfield-expandable_&]:focus-visible:outline-none [.ui-searchfield-expandable_&]:focus-visible:shadow-ring [.ui-searchfield-expandable[data-open]_&]:w-[calc(var(--lui-sf-h)_-_10px)] [.ui-searchfield-expandable[data-open]_&]:h-[calc(var(--lui-sf-h)_-_10px)] [.ui-searchfield-expandable[data-open]_&]:cursor-text [.ui-searchfield-expandable[data-open]_&]:hover:bg-transparent",
  "input": "flex-1 min-w-0 border-0 outline-none bg-transparent text-[color:inherit] placeholder:text-text-3 [&::-webkit-search-cancel-button]:hidden [.ui-searchfield-expandable_&]:w-0 [.ui-searchfield-expandable_&]:[flex:0_0_0] [.ui-searchfield-expandable_&]:opacity-[0] [.ui-searchfield-expandable_&]:p-0 [.ui-searchfield-expandable[data-open]_&]:flex-1 [.ui-searchfield-expandable[data-open]_&]:w-auto [.ui-searchfield-expandable[data-open]_&]:opacity-[1] [.ui-searchfield-expandable[data-open]_&]:[transition:opacity_var(--dur)_var(--ease)_.12s]",
  "clear": "grid place-items-center flex-none w-[24px] h-[24px] p-0 border-0 rounded-full bg-transparent text-text-3 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring",
  "kbd": "flex-none",
  "expandable": "ui-searchfield-expandable w-auto inline-block",
  "particles": "absolute inset-0 pointer-events-none [&>span]:absolute [&>span]:w-[5px] [&>span]:h-[5px] [&>span]:rounded-full [&>span]:bg-accent [&>span]:opacity-[0] [&>span]:[animation:lui-sf-float_3.2s_var(--ease)_infinite] [&>span:nth-child(even)]:w-[4px] [&>span:nth-child(even)]:h-[4px] motion-reduce:hidden",
  "hint": "flex items-center justify-center gap-[6px] m-[8px_0_0] text-xs text-text-3 [animation:lui-sf-fade_var(--dur)_var(--ease-out)] motion-reduce:[transition:none] motion-reduce:[animation:none]",
  "hint-panel": "m-[2px_0_0] pt-[8px] border-t border-solid border-t-border",
  "panel": "absolute [inset-inline:0] top-[calc(100%_+_8px)] z-[var(--z-popover)] grid gap-[12px] p-[10px] border border-solid border-border rounded-md bg-surface shadow-lg [animation:lui-sf-panel_var(--dur-fast)_var(--ease-out)] [.ui-searchfield-expandable_&]:w-[var(--lui-sf-open)] motion-reduce:[transition:none] motion-reduce:[animation:none]",
  "group": "grid gap-[4px]",
  "grouprow": "flex items-center justify-between gap-[10px]",
  "grouplabel": "m-0 py-0 px-[6px] text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3",
  "clearall": "border-0 bg-transparent text-accent text-[12px] font-semibold cursor-pointer hover:[text-decoration:underline] focus-visible:outline-none focus-visible:shadow-ring",
  "options": "grid max-h-[220px] overflow-y-auto",
  "option": "flex items-center gap-[9px] w-full py-[8px] px-[9px] border-0 rounded-sm bg-transparent text-text text-sm text-start cursor-pointer data-[active]:bg-[color:color-mix(in_oklab,_var(--accent)_9%,_transparent)] [&>svg]:flex-none [&>svg]:text-text-3 data-[active]:[&>svg]:text-accent",
  "optiontext": "grid gap-[1px] min-w-0",
  "desc": "text-[12px] text-text-3",
  "chips": "flex flex-wrap gap-[6px] p-[2px_6px_0]",
  "chip": "inline-flex items-center gap-[5px] py-[4px] px-[11px] border border-solid border-border rounded-full bg-surface-2 text-text-2 text-[12.5px] cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-accent hover:border-accent hover:text-accent-fg data-[active]:bg-accent data-[active]:border-accent data-[active]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring [&>svg]:opacity-[.7]",
  "loading": "m-0 py-[10px] px-[4px] text-center text-sm text-text-3",
  "empty": "m-0 py-[10px] px-[4px] text-center text-sm text-text-3",
};

export interface SearchSuggestion {
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

export interface SearchFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "onSelect" | "size" | "type"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Uitgevoerd bij Enter of een klik op een voorstel of recente zoekopdracht. */
  onSearch?: (value: string) => void;
  /** Voorstellen onder het veld. */
  suggestions?: Array<SearchSuggestion | string>;
  /** Zelf filteren uitzetten, bv. als de server het al deed. */
  filter?: boolean;
  /** Eerdere zoekopdrachten als chips, met een knop om ze te wissen. */
  recent?: string[];
  onRecentClear?: () => void;
  onRecentSelect?: (value: string) => void;
  /**
   * Sneltoets die in het veld getoond wordt én echt werkt, bv. "Ctrl K" of "⌘ K".
   * Ctrl en ⌘ worden allebei aanvaard, zodat hij op Windows en Mac werkt; het label
   * past zich aan het platform aan ("⌘K" op een Mac, "Ctrl K" elders).
   */
  shortcut?: string;
  /**
   * Begint als rond icoonknopje dat vanuit zichzelf openschuift tot een veld.
   * Escape of een klik ernaast klapt het weer dicht.
   */
  expandable?: boolean;
  /** Breedte in uitgeklapte staat. */
  expandedWidth?: number;
  /** Zwevende deeltjes rond het uitgeklapte veld. */
  particles?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  emptyLabel?: React.ReactNode;
  suggestionsLabel?: React.ReactNode;
  recentLabel?: React.ReactNode;
  clearLabel?: string;
  /** Tekst onder het veld, bv. "Esc om te sluiten". Standaard aan bij expandable. */
  hint?: React.ReactNode | false;
  maxResults?: number;
}

const alsVoorstel = (item: SearchSuggestion | string): SearchSuggestion =>
  typeof item === "string" ? { value: item } : item;

/** Haalt de toets uit "Ctrl K", "⌘K" of "Mod+K": het laatste letter- of cijferteken. */
function toetsUit(sneltoets?: string): string | null {
  if (!sneltoets) return null;
  const tekens = sneltoets.replace(/[^a-z0-9/]/gi, "");
  return tekens ? tekens.slice(-1).toLowerCase() : null;
}

const DEELTJES = [
  { x: "8%", y: "-38%", d: 0 },
  { x: "22%", y: "130%", d: 0.9 },
  { x: "48%", y: "-46%", d: 1.6 },
  { x: "71%", y: "138%", d: 0.4 },
  { x: "88%", y: "-30%", d: 1.2 },
  { x: "96%", y: "112%", d: 2.1 },
];

/**
 * SearchField — zoekveld met voorstellen, recente zoekopdrachten en een
 * werkende sneltoets. Met `expandable` begint het als rond knopje dat vanuit
 * zichzelf openschuift tot een veld.
 */
export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    value,
    defaultValue = "",
    onValueChange,
    onSearch,
    suggestions,
    filter = true,
    recent,
    onRecentClear,
    onRecentSelect,
    shortcut,
    expandable,
    expandedWidth = 340,
    particles = true,
    open,
    defaultOpen,
    onOpenChange,
    size = "md",
    loading,
    emptyLabel = "Niets gevonden",
    suggestionsLabel = "Voorstellen",
    recentLabel = "Recent gezocht",
    clearLabel = "Wissen",
    hint,
    maxResults = 8,
    placeholder = "Zoeken…",
    disabled,
    className,
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const [tekst, setTekst] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  /* Bij expandable is "uit" of het veld openstaat; anders staat het altijd open. */
  const [uit, setUit] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? !expandable,
    onChange: onOpenChange,
  });
  const veldOpen = expandable ? uit : true;

  const [paneel, setPaneel] = React.useState(false);
  const [actief, setActief] = React.useState(-1);
  const wikkel = React.useRef<HTMLDivElement>(null);
  const veld = React.useRef<HTMLInputElement>(null);

  const zetRef = (node: HTMLInputElement | null) => {
    (veld as React.MutableRefObject<HTMLInputElement | null>).current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
  };

  const sluit = React.useCallback(() => {
    setPaneel(false);
    setActief(-1);
    if (expandable) setUit(false);
  }, [expandable, setUit]);

  useOutsideClick([wikkel], sluit, paneel || (expandable && uit));

  /* De sneltoets echt laten werken, niet alleen tonen. */
  const toets = toetsUit(shortcut);
  const mac = useIsMac();
  React.useEffect(() => {
    if (!toets || disabled) return;
    const opToets = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== toets) return;
      event.preventDefault();
      if (expandable) setUit(true);
      window.requestAnimationFrame(() => veld.current?.focus());
    };
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  }, [toets, disabled, expandable, setUit]);

  /* Na het openschuiven meteen de cursor in het veld, als de animatie loopt. */
  React.useEffect(() => {
    if (expandable && uit) {
      const timer = window.setTimeout(() => veld.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
  }, [expandable, uit]);

  const lijst = React.useMemo(() => {
    const alle = (suggestions ?? []).map(alsVoorstel);
    const term = tekst.trim().toLowerCase();
    const gefilterd =
      filter && term
        ? alle.filter(
            (item) =>
              item.value.toLowerCase().includes(term) ||
              (typeof item.label === "string" && item.label.toLowerCase().includes(term))
          )
        : alle;
    return gefilterd.slice(0, maxResults);
  }, [suggestions, tekst, filter, maxResults]);

  const recenten = recent ?? [];
  const heeftInhoud = loading || lijst.length > 0 || recenten.length > 0 || Boolean(tekst);
  const toontPaneel = veldOpen && paneel && heeftInhoud;
  const kiesbaar = [...lijst.map((item) => item.value), ...recenten];

  const kies = (waarde: string, uitRecent = false) => {
    setTekst(waarde);
    setActief(-1);
    setPaneel(false);
    if (uitRecent) onRecentSelect?.(waarde);
    onSearch?.(waarde);
  };

  const opToets = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      /* Eerst het paneel, dan de tekst, pas dan het hele veld dicht. */
      if (paneel && heeftInhoud) setPaneel(false);
      else if (tekst) setTekst("");
      else sluit();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (kiesbaar.length === 0) return;
      event.preventDefault();
      setPaneel(true);
      const stap = event.key === "ArrowDown" ? 1 : -1;
      const grens = kiesbaar.length;
      setActief((vorige) => {
        const volgende = vorige + stap;
        if (volgende < 0) return grens - 1;
        if (volgende >= grens) return 0;
        return volgende;
      });
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (actief >= 0 && kiesbaar[actief]) kies(kiesbaar[actief], actief >= lijst.length);
      else if (tekst.trim()) kies(tekst.trim());
    }
  };

  const toonHint = hint !== false && (hint !== undefined || expandable);
  const hintInhoud =
    hint && hint !== true ? (
      hint
    ) : (
      <>
        <Kbd>Esc</Kbd> om te sluiten
      </>
    );

  return (
    <div
      ref={wikkel}
      className={cn(
        "[--lui-sf-h:calc(42px_*_var(--density))] relative w-full",
        `${KLASSEN_SEARCHFIELD[String(size)] ?? ""}`,
        expandable && "ui-searchfield-expandable w-auto inline-block",
        className
      )}
      data-open={veldOpen ? "" : undefined}
      style={
        expandable
          ? ({ ...style, ["--lui-sf-open" as string]: `${expandedWidth}px` } as React.CSSProperties)
          : style
      }
    >
      <div className="ui-searchfield-box relative flex items-center gap-[8px] h-[var(--lui-sf-h)] p-[0_8px_0_4px] border border-solid border-border-strong rounded-md bg-surface text-text [transition:border-color_var(--dur-fast),_box-shadow_var(--dur),_transform_var(--dur)_var(--ease-out),_width_var(--dur-slow)_var(--ease-out),_padding_var(--dur-slow)_var(--ease-out),_border-radius_var(--dur-slow)_var(--ease-out)] focus-within:border-accent focus-within:shadow-[var(--ring),_0_8px_22px_color-mix(in_oklab,_var(--accent)_14%,_transparent)] focus-within:[transform:translateY(-1px)] data-[panel]:[transform:none] [.ui-searchfield-expandable_&]:w-[calc(var(--lui-sf-h)_+_4px)] [.ui-searchfield-expandable_&]:p-0 [.ui-searchfield-expandable_&]:overflow-visible [.ui-searchfield-expandable_&]:border-accent [.ui-searchfield-expandable_&]:rounded-full [.ui-searchfield-expandable_&]:justify-center [.ui-searchfield-expandable_&]:gap-0 [.ui-searchfield-expandable[data-open]_&]:w-[var(--lui-sf-open)] [.ui-searchfield-expandable[data-open]_&]:p-[0_8px_0_4px] [.ui-searchfield-expandable[data-open]_&]:justify-start [.ui-searchfield-expandable[data-open]_&]:gap-[8px] [.ui-searchfield-expandable[data-open]_&]:shadow-[0_0_0_4px_color-mix(in_oklab,_var(--accent)_12%,_transparent),_0_10px_28px_color-mix(in_oklab,_var(--accent)_18%,_transparent)] motion-reduce:[transition:none] motion-reduce:[animation:none] motion-reduce:focus-within:[transform:none]" data-panel={toontPaneel ? "" : undefined}>
        {expandable && particles && veldOpen && (
          <span className="absolute inset-0 pointer-events-none [&>span]:absolute [&>span]:w-[5px] [&>span]:h-[5px] [&>span]:rounded-full [&>span]:bg-accent [&>span]:opacity-[0] [&>span]:[animation:lui-sf-float_3.2s_var(--ease)_infinite] [&>span:nth-child(even)]:w-[4px] [&>span:nth-child(even)]:h-[4px] motion-reduce:hidden" aria-hidden="true">
            {DEELTJES.map((deeltje, index) => (
              <span
                key={index}
                style={{ left: deeltje.x, top: deeltje.y, animationDelay: `${deeltje.d}s` }}
              />
            ))}
          </span>
        )}

        <button
          type="button"
          className="grid place-items-center flex-none w-[calc(var(--lui-sf-h)_-_10px)] h-[calc(var(--lui-sf-h)_-_10px)] p-0 border-0 rounded-full bg-transparent text-text-3 cursor-text [.ui-searchfield-box:focus-within_&]:text-accent [.ui-searchfield-expandable_&]:w-full [.ui-searchfield-expandable_&]:h-full [.ui-searchfield-expandable_&]:text-accent [.ui-searchfield-expandable_&]:cursor-pointer [.ui-searchfield-expandable_&]:[&:hover:not(:disabled)]:bg-[color:color-mix(in_oklab,_var(--accent)_9%,_transparent)] [.ui-searchfield-expandable_&]:focus-visible:outline-none [.ui-searchfield-expandable_&]:focus-visible:shadow-ring [.ui-searchfield-expandable[data-open]_&]:w-[calc(var(--lui-sf-h)_-_10px)] [.ui-searchfield-expandable[data-open]_&]:h-[calc(var(--lui-sf-h)_-_10px)] [.ui-searchfield-expandable[data-open]_&]:cursor-text [.ui-searchfield-expandable[data-open]_&]:hover:bg-transparent"
          tabIndex={expandable && !veldOpen ? 0 : -1}
          onClick={() => {
            if (expandable && !veldOpen) setUit(true);
            else veld.current?.focus();
          }}
          disabled={disabled}
          aria-label={expandable && !veldOpen ? (typeof placeholder === "string" ? placeholder : "Zoeken") : undefined}
          aria-hidden={expandable && !veldOpen ? undefined : true}
          aria-expanded={expandable ? veldOpen : undefined}
        >
          <Icon name="search" size={expandable ? 18 : 16} />
        </button>

        <input
          ref={zetRef}
          type="search"
          className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[color:inherit] placeholder:text-text-3 [&::-webkit-search-cancel-button]:hidden [.ui-searchfield-expandable_&]:w-0 [.ui-searchfield-expandable_&]:[flex:0_0_0] [.ui-searchfield-expandable_&]:opacity-[0] [.ui-searchfield-expandable_&]:p-0 [.ui-searchfield-expandable[data-open]_&]:flex-1 [.ui-searchfield-expandable[data-open]_&]:w-auto [.ui-searchfield-expandable[data-open]_&]:opacity-[1] [.ui-searchfield-expandable[data-open]_&]:[transition:opacity_var(--dur)_var(--ease)_.12s]"
          value={tekst}
          placeholder={placeholder}
          disabled={disabled}
          tabIndex={veldOpen ? 0 : -1}
          autoComplete="off"
          role="combobox"
          aria-expanded={toontPaneel}
          aria-autocomplete="list"
          onChange={(event) => {
            setTekst(event.target.value);
            setActief(-1);
            setPaneel(true);
          }}
          onFocus={(event) => {
            setPaneel(true);
            onFocus?.(event);
          }}
          onBlur={onBlur}
          onKeyDown={opToets}
          {...rest}
        />

        {tekst && (
          <button
            type="button"
            className="grid place-items-center flex-none w-[24px] h-[24px] p-0 border-0 rounded-full bg-transparent text-text-3 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
            onClick={() => {
              setTekst("");
              veld.current?.focus();
            }}
            aria-label="Zoekterm wissen"
          >
            <Icon name="x" size={14} />
          </button>
        )}
        {shortcut && !expandable && <Kbd className="flex-none">{sneltoetsLabel(shortcut, mac)}</Kbd>}
      </div>

      {toonHint && veldOpen && !toontPaneel && <p className="flex items-center justify-center gap-[6px] m-[8px_0_0] text-xs text-text-3 [animation:lui-sf-fade_var(--dur)_var(--ease-out)] motion-reduce:[transition:none] motion-reduce:[animation:none]">{hintInhoud}</p>}

      {toontPaneel && (
        <div className="absolute [inset-inline:0] top-[calc(100%_+_8px)] z-[var(--z-popover)] grid gap-[12px] p-[10px] border border-solid border-border rounded-md bg-surface shadow-lg [animation:lui-sf-panel_var(--dur-fast)_var(--ease-out)] [.ui-searchfield-expandable_&]:w-[var(--lui-sf-open)] motion-reduce:[transition:none] motion-reduce:[animation:none]" role="listbox">
          {loading && <p className="m-0 py-[10px] px-[4px] text-center text-sm text-text-3">Bezig met zoeken…</p>}

          {!loading && lijst.length > 0 && (
            <div className="grid gap-[4px]">
              <p className="m-0 py-0 px-[6px] text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3">{suggestionsLabel}</p>
              <div className="grid max-h-[220px] overflow-y-auto">
                {lijst.map((item, index) => (
                  <button
                    key={item.value}
                    type="button"
                    role="option"
                    aria-selected={actief === index}
                    className="flex items-center gap-[9px] w-full py-[8px] px-[9px] border-0 rounded-sm bg-transparent text-text text-sm text-start cursor-pointer data-[active]:bg-[color:color-mix(in_oklab,_var(--accent)_9%,_transparent)] [&>svg]:flex-none [&>svg]:text-text-3 data-[active]:[&>svg]:text-accent"
                    data-active={actief === index ? "" : undefined}
                    onMouseEnter={() => setActief(index)}
                    onClick={() => kies(item.value)}
                  >
                    {item.icon ?? <Icon name="search" size={14} />}
                    <span className="grid gap-[1px] min-w-0">
                      <span>{item.label ?? item.value}</span>
                      {item.description && <span className="text-[12px] text-text-3">{item.description}</span>}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && lijst.length === 0 && tekst && <p className="m-0 py-[10px] px-[4px] text-center text-sm text-text-3">{emptyLabel}</p>}

          {!loading && recenten.length > 0 && (
            <div className="grid gap-[4px]">
              <div className="flex items-center justify-between gap-[10px]">
                <p className="m-0 py-0 px-[6px] text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3">{recentLabel}</p>
                {onRecentClear && (
                  <button type="button" className="border-0 bg-transparent text-accent text-[12px] font-semibold cursor-pointer hover:[text-decoration:underline] focus-visible:outline-none focus-visible:shadow-ring" onClick={onRecentClear}>
                    {clearLabel}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-[6px] p-[2px_6px_0]">
                {recenten.map((item, index) => {
                  const plek = lijst.length + index;
                  const gekozen = actief === plek || item === tekst;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="option"
                      aria-selected={actief === plek}
                      className="inline-flex items-center gap-[5px] py-[4px] px-[11px] border border-solid border-border rounded-full bg-surface-2 text-text-2 text-[12.5px] cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-accent hover:border-accent hover:text-accent-fg data-[active]:bg-accent data-[active]:border-accent data-[active]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring [&>svg]:opacity-[.7]"
                      data-active={gekozen ? "" : undefined}
                      onMouseEnter={() => setActief(plek)}
                      onClick={() => kies(item, true)}
                    >
                      <Icon name="clock" size={12} />
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {toonHint && <p className="flex items-center justify-center gap-[6px] text-xs text-text-3 [animation:lui-sf-fade_var(--dur)_var(--ease-out)] motion-reduce:[transition:none] motion-reduce:[animation:none] m-[2px_0_0] pt-[8px] border-t border-solid border-t-border">{hintInhoud}</p>}
        </div>
      )}
    </div>
  );
});
