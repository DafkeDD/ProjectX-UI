"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Dialog, DialogContent } from "./dialog";
import { Kbd } from "./kbd";

interface CommandContextValue {
  query: string;
  setQuery: (query: string) => void;
  listRef: React.RefObject<HTMLDivElement | null>;
  matches: (text: string) => boolean;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

function useCommand(component: string): CommandContextValue {
  const context = React.useContext(CommandContext);
  if (!context) throw new Error(`<${component}> moet binnen <Command> staan.`);
  return context;
}

const ITEM_SELECTOR = '[data-lui-command-item]:not([hidden]):not([data-disabled])';

export interface CommandProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Externe zoekterm (controlled). */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Eigen filterfunctie; standaard een simpele "bevat"-match. */
  filter?: (text: string, query: string) => boolean;
}

/** Command — zoek- en actiepalet (⌘K), volledig eigen implementatie. */
export const Command = React.forwardRef<HTMLDivElement, CommandProps>(function Command(
  { value, onValueChange, filter, className, children, onKeyDown, ...rest },
  ref
) {
  const [internal, setInternal] = React.useState("");
  const query = value ?? internal;
  const listRef = React.useRef<HTMLDivElement | null>(null);

  const setQuery = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const matches = React.useCallback(
    (text: string) => {
      if (!query.trim()) return true;
      if (filter) return filter(text, query);
      return text.toLowerCase().includes(query.toLowerCase());
    },
    [query, filter]
  );

  const move = (delta: number) => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    if (items.length === 0) return;
    const currentIndex = items.findIndex((item) => item.hasAttribute("data-active"));
    const nextIndex = (currentIndex + delta + items.length) % items.length;
    items.forEach((item) => item.removeAttribute("data-active"));
    const next = items[nextIndex];
    next.setAttribute("data-active", "");
    next.scrollIntoView({ block: "nearest" });
  };

  React.useEffect(() => {
    // Ook verborgen items opruimen: anders blijft een weggefilterd item "actief" en kiest Enter dat.
    listRef.current?.querySelectorAll("[data-lui-command-item][data-active]").forEach((item) => item.removeAttribute("data-active"));
    listRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.setAttribute("data-active", "");
  }, [query, children]);

  return (
    <CommandContext.Provider value={{ query, setQuery, listRef, matches }}>
      <div
        ref={ref}
        className={cn("flex flex-col min-h-0", className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "ArrowDown") {
            event.preventDefault();
            move(1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            move(-1);
          } else if (event.key === "Enter") {
            const active = listRef.current?.querySelector<HTMLElement>(`${ITEM_SELECTOR}[data-active]`);
            if (active) {
              event.preventDefault();
              active.click();
            }
          }
        }}
        {...rest}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
});

export interface CommandInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  icon?: React.ReactNode;
}

export const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(function CommandInput(
  { icon, className, placeholder = "Typ een commando of zoek…", ...rest },
  ref
) {
  const { query, setQuery } = useCommand("CommandInput");

  return (
    <div className={cn("flex items-center gap-[11px] py-[14px] px-[16px] border-b border-solid border-b-border flex-none", className)}>
      <span className="inline-flex text-text-3 flex-none">{icon ?? <Icon name="search" size={17} />}</span>
      <input
        ref={ref}
        className="flex-1 min-w-0 border-0 outline-none bg-transparent text-md text-text placeholder:text-text-3"
        placeholder={placeholder}
        value={query}
        autoFocus
        onChange={(event) => setQuery(event.target.value)}
        {...rest}
      />
    </div>
  );
});

export const CommandList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CommandList({ className, children, ...rest }, ref) {
    const { listRef } = useCommand("CommandList");
    return (
      <div
        ref={(node) => {
          (listRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          if (typeof ref === "function") ref(node as HTMLDivElement);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        role="listbox"
        className={cn("ui-command-list overflow-y-auto [overscroll-behavior:contain] p-[6px] max-h-[380px] min-h-0", className)}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

/** Wordt alleen getoond wanneer geen enkel item overblijft. */
export const CommandEmpty = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CommandEmpty({ className, children, ...rest }, ref) {
    const { listRef, query } = useCommand("CommandEmpty");
    const [empty, setEmpty] = React.useState(false);

    React.useEffect(() => {
      const items = listRef.current?.querySelectorAll(ITEM_SELECTOR);
      setEmpty((items?.length ?? 0) === 0);
    }, [query, listRef, children]);

    if (!empty) return null;
    return (
      <div ref={ref} className={cn("py-[34px] px-[16px] text-center text-[13.5px] text-text-3", className)} {...rest}>
        {children ?? "Geen resultaten gevonden."}
      </div>
    );
  }
);

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: React.ReactNode;
}

export const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(function CommandGroup(
  { heading, className, children, ...rest },
  ref
) {
  const { query } = useCommand("CommandGroup");
  const inner = React.useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const items = inner.current?.querySelectorAll(ITEM_SELECTOR);
    setVisible((items?.length ?? 0) > 0);
  }, [query, children]);

  return (
    <div
      ref={(node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      role="group"
      hidden={!visible || undefined}
      className={cn("ui-command-group [.ui-command-group+&]:mt-[4px]", className)}
      {...rest}
    >
      {heading && <div className="p-[8px_10px_5px] text-[11px] font-[650] tracking-[.06em] uppercase text-text-3">{heading}</div>}
      {children}
    </div>
  );
});

export interface CommandItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tekst waarop gefilterd wordt (standaard: de children als string). */
  value?: string;
  icon?: React.ReactNode;
  shortcut?: React.ReactNode;
  onSelect?: () => void;
}

export const CommandItem = React.forwardRef<HTMLButtonElement, CommandItemProps>(function CommandItem(
  { value, icon, shortcut, onSelect, className, children, disabled, onClick, ...rest },
  ref
) {
  const { matches } = useCommand("CommandItem");
  const text = value ?? (typeof children === "string" ? children : "");
  const visible = matches(text);

  return (
    <button
      ref={ref}
      type="button"
      role="option"
      tabIndex={-1}
      hidden={!visible || undefined}
      data-lui-command-item=""
      data-disabled={disabled ? "" : undefined}
      disabled={disabled}
      className={cn("ui-command-item flex items-center gap-[11px] w-full py-[9px] px-[11px] border-0 bg-transparent rounded-sm text-base text-text text-left cursor-pointer data-[active]:bg-accent-tint data-[active]:text-accent-active data-[disabled]:opacity-[.45] data-[disabled]:cursor-not-allowed", className)}
      onMouseEnter={(event) => {
        const list = event.currentTarget.closest(".ui-command-list");
        list?.querySelectorAll("[data-active]").forEach((node) => node.removeAttribute("data-active"));
        event.currentTarget.setAttribute("data-active", "");
      }}
      onClick={(event) => {
        onClick?.(event);
        onSelect?.();
      }}
      {...rest}
    >
      {icon && <span className="[.ui-command-item[data-active]_&]:text-accent inline-flex text-text-3 flex-none [&_svg]:w-[17px] [&_svg]:h-[17px]">{icon}</span>}
      <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{children}</span>
      {shortcut && <span className="flex-none text-[11.5px] text-text-3 font-mono">{shortcut}</span>}
    </button>
  );
});

export const CommandSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CommandSeparator({ className, ...rest }, ref) {
    return <div ref={ref} role="separator" className={cn("h-[1px] bg-border my-[5px] mx-[6px]", className)} {...rest} />;
  }
);

export const CommandFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CommandFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex items-center gap-[14px] flex-none py-[10px] px-[14px] border-t border-solid border-t-border text-sm text-text-3 bg-surface-2", className)} {...rest} />;
  }
);

export interface CommandDialogProps extends CommandProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Opent automatisch met ⌘K op een Mac en Ctrl+K op Windows en Linux. */
  shortcut?: boolean;
  /** Letter van de sneltoets; standaard "k". */
  shortcutKey?: string;
}

/** CommandDialog — het palet in een modaal venster, met ⌘K-sneltoets. */
export function CommandDialog({
  open,
  onOpenChange,
  shortcut = true,
  shortcutKey = "k",
  children,
  ...commandProps
}: CommandDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  // De listener mag niet bij elke render opnieuw aangehangen worden, maar moet
  // wel de actuele staat zien. Vandaar een ref, zoals in useEscapeKey.
  const wissel = React.useRef<() => void>(() => undefined);
  wissel.current = () => setOpen(!isOpen);

  React.useEffect(() => {
    if (!shortcut) return;
    const listener = (event: KeyboardEvent) => {
      // Ctrl én ⌘ werken allebei: zo doet de sneltoets het op elk toestel.
      if (event.key.toLowerCase() === shortcutKey.toLowerCase() && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault();
        wissel.current();
      }
    };
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [shortcut, shortcutKey]);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent size="lg" hideClose className="ui-command-dialog p-0 overflow-hidden" aria-label={commandProps["aria-label"] ?? "Zoeken"}>
        <Command {...commandProps}>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}

export interface CommandTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tekst in de knop, zoals een placeholder. */
  placeholder?: string;
  /** Letter van de sneltoets die ernaast staat; standaard "K". */
  shortcutKey?: string;
}

/**
 * CommandTrigger — zoekknop in de vorm van een zoekveld, met de sneltoets ernaast
 * (⌘K op een Mac, Ctrl K elders). Opent een CommandDialog met onClick.
 */
export const CommandTrigger = React.forwardRef<HTMLButtonElement, CommandTriggerProps>(function CommandTrigger(
  { placeholder = "Zoeken…", shortcutKey = "K", className, children, ...rest },
  ref
) {
  return (
    <button ref={ref} type="button" aria-haspopup="dialog" className={cn("inline-flex items-center gap-[9px] min-w-[220px] h-[calc(34px_*_var(--density))] p-[0_6px_0_11px] border border-solid border-border rounded-full bg-surface-2 text-text-3 text-sm text-left cursor-pointer [transition:border-color_var(--dur-fast)_var(--ease),_background_var(--dur-fast)_var(--ease)] hover:border-border-strong hover:bg-surface focus-visible:outline-none focus-visible:shadow-ring", className)} {...rest}>
      <Icon name="search" size={15} className="flex-none" />
      <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{children ?? placeholder}</span>
      <Kbd keys={["mod", shortcutKey.toUpperCase()]} className="flex-none" aria-hidden="true" />
    </button>
  );
});
