"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { composeRefs } from "../lib/slot";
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

interface SelectContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  register: (value: string, label: string) => void;
  labels: Map<string, string>;
  disabled?: boolean;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelect(component: string): SelectContextValue {
  const context = React.useContext(SelectContext);
  if (!context) throw new Error(`<${component}> moet binnen <Select> staan.`);
  return context;
}

const OPTION_SELECTOR = '[data-lui-option]:not([data-disabled])';

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

/** Select — eigen listbox (geen native <select>), volledig stijlbaar. */
export function Select({ value, defaultValue, onValueChange, disabled, children }: SelectProps) {
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const [labels, setLabels] = React.useState<Map<string, string>>(new Map());

  const register = React.useCallback((itemValue: string, label: string) => {
    setLabels((prev) => {
      if (prev.get(itemValue) === label) return prev;
      const next = new Map(prev);
      next.set(itemValue, label);
      return next;
    });
  }, []);

  return (
    <SelectContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setCurrent(next);
          setOpen(false);
          triggerRef.current?.focus();
        },
        open,
        setOpen,
        triggerRef,
        contentRef,
        register,
        labels,
        disabled,
      }}
    >
      {children}
    </SelectContext.Provider>
  );
}

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
}

export const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  function SelectTrigger({ size = "md", invalid, className, children, onKeyDown, ...rest }, ref) {
    const { open, setOpen, triggerRef, contentRef, disabled } = useSelect("SelectTrigger");

    return (
      <button
        ref={composeRefs(ref, triggerRef)}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        data-state={open ? "open" : "closed"}
        disabled={disabled ?? rest.disabled}
        aria-invalid={invalid || undefined}
        className={cn("ui-select-trigger [.ui-inputgroup>&]:flex-1 [.ui-inputgroup>&]:min-w-0 flex items-center gap-[8px] w-full h-[calc(42px_*_var(--density))] p-[0_11px_0_13px] bg-surface text-text border border-solid border-border-strong rounded-sm text-base text-left cursor-pointer [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:border-text-3 focus-visible:outline-none focus-visible:border-accent focus-visible:shadow-ring data-[state=open]:border-accent data-[state=open]:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed", `${KLASSEN_INPUT[String(size)] ?? ""}`, invalid && "border-red focus:border-red focus:shadow-ring-red", className)}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
            window.setTimeout(() => {
              const active =
                contentRef.current?.querySelector<HTMLElement>('[data-lui-option][data-selected]') ??
                contentRef.current?.querySelector<HTMLElement>(OPTION_SELECTOR);
              active?.focus();
            }, 0);
          }
        }}
        {...rest}
      >
        {children}
        <Icon name="chevronDown" size={16} className="flex-none text-text-3 [transition:transform_var(--dur)] [.ui-select-trigger[data-state='open']_&]:[transform:rotate(180deg)]" />
      </button>
    );
  }
);

export interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  placeholder?: string;
}

/** Toont het label van de gekozen optie, of de placeholder. */
export const SelectValue = React.forwardRef<HTMLSpanElement, SelectValueProps>(function SelectValue(
  { placeholder = "Kies…", className, ...rest },
  ref
) {
  const { value, labels } = useSelect("SelectValue");
  const label = value !== undefined ? labels.get(value) : undefined;

  return (
    <span
      ref={ref}
      className={cn("flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap", label === undefined && "text-text-3", className)}
      {...rest}
    >
      {label ?? placeholder}
    </span>
  );
});

export interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Zoekbalk bovenaan de lijst. */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  function SelectContent(
    {
      searchable,
      searchPlaceholder = "Zoeken…",
      emptyMessage = "Geen resultaten",
      className,
      children,
      style,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const { open, setOpen, triggerRef, contentRef, register } = useSelect("SelectContent");
    const [query, setQuery] = React.useState("");

    // Labels al kennen terwijl de lijst dicht is: anders toont SelectValue bij een
    // defaultValue de placeholder tot iemand de lijst een eerste keer opent.
    React.useEffect(() => {
      verzamelLabels(children, register);
    }, [children, register]);
    const { render: zichtbaar, state: fase } = usePresence(open, contentRef, 160);
    const position = useAnchorPosition(triggerRef, contentRef, zichtbaar, {
      side: "bottom",
      align: "start",
      offset: 5,
      matchWidth: true,
    });

    useEscapeKey(() => {
      setOpen(false);
      triggerRef.current?.focus();
    }, open);
    useOutsideClick([triggerRef as React.RefObject<HTMLElement>, contentRef], () => setOpen(false), open);

    React.useEffect(() => {
      if (!open) setQuery("");
    }, [open]);

    if (!zichtbaar) return null;

    const navigeer = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      const items = Array.from(contentRef.current?.querySelectorAll<HTMLElement>(OPTION_SELECTOR) ?? []);
      if (items.length === 0) return;
      const index = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1 + items.length) % items.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      }
    };

    const filtered = searchable ? filterChildren(children, query) : children;
    const isEmpty = searchable && React.Children.count(filtered) === 0;

    return (
      <Portal>
        <div
          ref={composeRefs(ref, contentRef)}
          role="listbox" data-state={fase} data-side={position.side}
          className={cn("[transform-origin:top] data-[side=top]:[--lui-float-y:5px] data-[side=top]:[transform-origin:bottom] data-[state=closed]:[animation:lui-menu-out_.13s_var(--ease)_both] data-[state=closed]:pointer-events-none z-[var(--z-popover)] flex flex-col min-h-0 bg-surface border border-solid border-border rounded-md shadow-lg p-[5px] overflow-hidden [animation:lui-menu-in_var(--dur-fast)_var(--ease)_both]", className)}
          style={{ ...position.style, ...style, opacity: position.ready ? 1 : 0 }}
          {...rest}
          // Ná {...rest}, zodat een eigen onKeyDown de pijltjesnavigatie niet wegneemt.
          onKeyDown={navigeer}
        >
          {searchable && (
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
          )}
          <div className="[&>:nth-child(-n+12)]:[animation:lui-item-in_.22s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:15ms] [&>:nth-child(3)]:[animation-delay:30ms] [&>:nth-child(4)]:[animation-delay:45ms] [&>:nth-child(5)]:[animation-delay:60ms] [&>:nth-child(6)]:[animation-delay:75ms] [&>:nth-child(7)]:[animation-delay:90ms] [&>:nth-child(8)]:[animation-delay:105ms] [&>:nth-child(n+9)]:[animation-delay:120ms] overflow-y-auto [overscroll-behavior:contain] min-h-0">
            {isEmpty ? <div className="py-[18px] px-[12px] text-center text-[13px] text-text-3">{emptyMessage}</div> : filtered}
          </div>
        </div>
      </Portal>
    );
  }
);

/** Loopt door de children (ook groepen en fragmenten) en registreert elk SelectItem-label. */
function verzamelLabels(children: React.ReactNode, register: (value: string, label: string) => void) {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { children?: React.ReactNode; value?: unknown };
    if (child.type === SelectItem && typeof props.value === "string") {
      register(props.value, typeof props.children === "string" ? props.children : String(props.children ?? props.value));
    } else if (props.children) {
      verzamelLabels(props.children, register);
    }
  });
}

function filterChildren(children: React.ReactNode, query: string): React.ReactNode {
  if (!query.trim()) return children;
  const needle = query.toLowerCase();
  return React.Children.toArray(children).filter((child) => {
    if (!React.isValidElement(child)) return false;
    const props = child.props as { children?: React.ReactNode; value?: string };
    const text = `${typeof props.children === "string" ? props.children : ""} ${props.value ?? ""}`;
    return text.toLowerCase().includes(needle);
  });
}

export interface SelectItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  icon?: React.ReactNode;
  description?: React.ReactNode;
}

export const SelectItem = React.forwardRef<HTMLButtonElement, SelectItemProps>(function SelectItem(
  { value, icon, description, className, children, disabled, ...rest },
  ref
) {
  const { value: selected, setValue, register } = useSelect("SelectItem");
  const isSelected = selected === value;

  React.useEffect(() => {
    register(value, typeof children === "string" ? children : String(children ?? value));
  }, [register, value, children]);

  return (
    <button
      ref={ref}
      type="button"
      role="option"
      tabIndex={-1}
      aria-selected={isSelected}
      data-lui-option=""
      data-selected={isSelected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      className={cn("[.ui-combobox_&]:data-[active]:bg-surface-3 flex items-center gap-[9px] w-full p-[calc(8px_*_var(--density))_11px] border-0 bg-transparent rounded-sm text-base text-text text-left cursor-pointer [transition:background_var(--dur-fast)] [&:hover:not([data-disabled])]:bg-surface-3 [&:hover:not([data-disabled])]:outline-none [&:focus-visible:not([data-disabled])]:bg-surface-3 [&:focus-visible:not([data-disabled])]:outline-none data-[disabled]:opacity-[.45] data-[disabled]:cursor-not-allowed", isSelected && "[.ui-combobox_&]:data-[active]:bg-accent-tint-2 bg-accent-tint text-accent-active font-semibold hover:bg-accent-tint-2", className)}
      onClick={() => !disabled && setValue(value)}
      {...rest}
    >
      {icon && <span className="inline-flex text-text-3 flex-none">{icon}</span>}
      <span className="flex-1 min-w-0 flex flex-col gap-[1px]">
        <span className="overflow-hidden text-ellipsis whitespace-nowrap">{children}</span>
        {description && <span className="text-sm text-text-3 font-normal">{description}</span>}
      </span>
      {isSelected && <Icon name="check" size={15} className="flex-none text-accent" />}
    </button>
  );
});

export const SelectLabel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SelectLabel({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("p-[7px_10px_5px] text-[11px] font-[650] tracking-[.06em] uppercase text-text-3", className)} {...rest} />;
  }
);

export const SelectSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SelectSeparator({ className, ...rest }, ref) {
    return <div ref={ref} role="separator" className={cn("h-[1px] bg-border my-[4px] mx-[6px]", className)} {...rest} />;
  }
);

export const SelectGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SelectGroup({ className, ...rest }, ref) {
    return <div ref={ref} role="group" className={cn("flex flex-col", className)} {...rest} />;
  }
);
