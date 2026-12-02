"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { useAnchorPosition } from "../lib/anchor";
import { useControllableState, useEscapeKey, useOutsideClick, usePresence } from "../lib/hooks";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_INPUT: Record<string, string> = {
  "invalid": "border-red focus:border-red focus:shadow-ring-red",
  "sm": "h-[calc(34px_*_var(--density))] py-0 px-[10px] text-[13px] rounded-xs",
  "lg": "h-[calc(48px_*_var(--density))] py-0 px-[15px] text-md rounded-md",
  "wrap": "ui-input-wrap relative flex items-stretch w-full",
  "affix": "absolute top-0 bottom-0 flex items-center text-text-3 pointer-events-none text-[13px] [&_svg]:w-[16px] [&_svg]:h-[16px]",
  "prefix": "left-[12px]",
  "suffix": "right-[12px] pointer-events-auto",
  "has-prefix": "pl-[36px]",
  "has-suffix": "pr-[36px]",
  "addon": "ui-input-addon [.ui-input-wrap_&]:inline-flex [.ui-input-wrap_&]:items-center [.ui-input-wrap_&]:py-0 [.ui-input-wrap_&]:px-[12px] [.ui-input-wrap_&]:bg-surface-3 [.ui-input-wrap_&]:border [.ui-input-wrap_&]:border-solid [.ui-input-wrap_&]:border-border-strong [.ui-input-wrap_&]:border-l-0 [.ui-input-wrap_&]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [.ui-input-wrap_&]:text-text-3 [.ui-input-wrap_&]:text-[13px] [.ui-input-wrap_&]:font-mono [.ui-input-wrap_&]:whitespace-nowrap [.ui-input-wrap-invalid_&]:border-red",
  "wrap-sm": "ui-input-wrap-sm",
  "wrap-lg": "ui-input-wrap-lg",
  "wrap-invalid": "ui-input-wrap-invalid",
};

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Optionele groepsnaam; opties met dezelfde groep staan samen. */
  group?: string;
}

export interface ComboboxProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: "sm" | "md" | "lg";
  /** Toont een wisknop wanneer er een waarde gekozen is. */
  clearable?: boolean;
}

/** Combobox — zoekbare keuzelijst met toetsenbordnavigatie. */
export const Combobox = React.forwardRef<HTMLDivElement, ComboboxProps>(function Combobox(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    placeholder = "Kies…",
    searchPlaceholder = "Zoeken…",
    emptyMessage = "Geen resultaten",
    disabled,
    invalid,
    size = "md",
    clearable,
    className,
    ...rest
  },
  ref
) {
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const anchorRef = triggerRef as React.RefObject<HTMLElement | null>;
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);

  const { render: zichtbaar, state: fase } = usePresence(open, contentRef, 160);
  const position = useAnchorPosition(anchorRef, contentRef, zichtbaar, {
    side: "bottom",
    align: "start",
    offset: 5,
    matchWidth: true,
  });

  useEscapeKey(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, open);
  useOutsideClick([anchorRef, contentRef], () => setOpen(false), open);

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((option) =>
      `${option.label} ${option.description ?? ""} ${option.value}`.toLowerCase().includes(needle)
    );
  }, [options, query]);

  const selected = options.find((option) => option.value === current);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  React.useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelectorAll<HTMLElement>("[data-lui-combobox-item]")[activeIndex];
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    setCurrent(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[activeIndex];
      if (option) choose(option);
    }
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>();
    for (const option of filtered) {
      const key = option.group ?? "";
      const list = map.get(key) ?? [];
      list.push(option);
      map.set(key, list);
    }
    return map;
  }, [filtered]);

  let flatIndex = -1;

  return (
    <div ref={ref} className={cn("ui-combobox w-full", className)} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        data-state={open ? "open" : "closed"}
        className={cn("ui-select-trigger [.ui-inputgroup>&]:flex-1 [.ui-inputgroup>&]:min-w-0 flex items-center gap-[8px] w-full h-[calc(42px_*_var(--density))] p-[0_11px_0_13px] bg-surface text-text border border-solid border-border-strong rounded-sm text-base text-left cursor-pointer [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:border-text-3 focus-visible:outline-none focus-visible:border-accent focus-visible:shadow-ring data-[state=open]:border-accent data-[state=open]:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed", `${KLASSEN_INPUT[String(size)] ?? ""}`, invalid && "border-red focus:border-red focus:shadow-ring-red")}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {selected?.icon && <span className="inline-flex text-text-3 flex-none">{selected.icon}</span>}
        <span className={cn("flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap", !selected && "text-text-3")}>
          {selected?.label ?? placeholder}
        </span>
        {clearable && selected && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Wissen"
            className="inline-grid place-items-center w-[20px] h-[20px] rounded-full text-text-3 flex-none [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text"
            onClick={(event) => {
              event.stopPropagation();
              setCurrent("");
            }}
          >
            <Icon name="x" size={14} />
          </span>
        )}
        <Icon name="chevronsUpDown" size={15} className="flex-none text-text-3 [transition:transform_var(--dur)] [.ui-select-trigger[data-state='open']_&]:[transform:rotate(180deg)]" />
      </button>

      {zichtbaar && (
        <Portal>
          <div
            ref={contentRef} data-state={fase} data-side={position.side}
            className="[transform-origin:top] data-[side=top]:[--lui-float-y:5px] data-[side=top]:[transform-origin:bottom] data-[state=closed]:[animation:lui-menu-out_.13s_var(--ease)_both] data-[state=closed]:pointer-events-none z-[var(--z-popover)] flex flex-col min-h-0 bg-surface border border-solid border-border rounded-md shadow-lg p-[5px] overflow-hidden [animation:lui-menu-in_var(--dur-fast)_var(--ease)_both]"
            style={{ ...position.style, opacity: position.ready ? 1 : 0 }}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-[8px] py-[6px] px-[9px] mb-[4px] border-b border-solid border-b-border text-text-3">
              <Icon name="search" size={15} />
              <input
                autoFocus
                className="flex-1 min-w-0 border-0 outline-none bg-transparent text-base text-text placeholder:text-text-3"
                placeholder={searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="[&>:nth-child(-n+12)]:[animation:lui-item-in_.22s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:15ms] [&>:nth-child(3)]:[animation-delay:30ms] [&>:nth-child(4)]:[animation-delay:45ms] [&>:nth-child(5)]:[animation-delay:60ms] [&>:nth-child(6)]:[animation-delay:75ms] [&>:nth-child(7)]:[animation-delay:90ms] [&>:nth-child(8)]:[animation-delay:105ms] [&>:nth-child(n+9)]:[animation-delay:120ms] overflow-y-auto [overscroll-behavior:contain] min-h-0" ref={listRef} role="listbox">
              {filtered.length === 0 && <div className="py-[18px] px-[12px] text-center text-[13px] text-text-3">{emptyMessage}</div>}
              {Array.from(groups.entries()).map(([group, items]) => (
                <div key={group || "_"} role="group">
                  {group && <div className="p-[7px_10px_5px] text-[11px] font-[650] tracking-[.06em] uppercase text-text-3">{group}</div>}
                  {items.map((option) => {
                    flatIndex += 1;
                    const index = flatIndex;
                    const isSelected = option.value === current;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        tabIndex={-1}
                        aria-selected={isSelected}
                        data-lui-combobox-item=""
                        data-active={index === activeIndex ? "" : undefined}
                        data-disabled={option.disabled ? "" : undefined}
                        className={cn("[.ui-combobox_&]:data-[active]:bg-surface-3 flex items-center gap-[9px] w-full p-[calc(8px_*_var(--density))_11px] border-0 bg-transparent rounded-sm text-base text-text text-left cursor-pointer [transition:background_var(--dur-fast)] [&:hover:not([data-disabled])]:bg-surface-3 [&:hover:not([data-disabled])]:outline-none [&:focus-visible:not([data-disabled])]:bg-surface-3 [&:focus-visible:not([data-disabled])]:outline-none data-[disabled]:opacity-[.45] data-[disabled]:cursor-not-allowed", isSelected && "[.ui-combobox_&]:data-[active]:bg-accent-tint-2 bg-accent-tint text-accent-active font-semibold hover:bg-accent-tint-2")}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => choose(option)}
                      >
                        {option.icon && <span className="inline-flex text-text-3 flex-none">{option.icon}</span>}
                        <span className="flex-1 min-w-0 flex flex-col gap-[1px]">
                          <span className="overflow-hidden text-ellipsis whitespace-nowrap">{option.label}</span>
                          {option.description && (
                            <span className="text-sm text-text-3 font-normal">{option.description}</span>
                          )}
                        </span>
                        {isSelected && <Icon name="check" size={15} className="flex-none text-accent" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
});
