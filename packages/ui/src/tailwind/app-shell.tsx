"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useEscapeKey } from "../lib/hooks";

interface ShellContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** Gedraagt zich als op gsm, ook op een breed scherm (zie AppShell `compact`). */
  compact: boolean;
}

const ShellContext = React.createContext<ShellContextValue | null>(null);

/** Toegang tot de staat van de app-shell (ingeklapt / mobiel menu). */
export function useShell(): ShellContextValue {
  const context = React.useContext(ShellContext);
  if (!context) throw new Error("useShell() vereist een <AppShell> hoger in de boom.");
  return context;
}

export type AppShellMobileMode = "overlay" | "push" | "reveal";

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Hoe het menu op gsm binnenkomt:
   * "overlay" — schuift over de pagina, met een donkere laag erachter (standaard);
   * "push" — duwt de pagina opzij;
   * "reveal" — de pagina schuift weg en krimpt, het menu ligt eronder.
   */
  mobileMode?: AppShellMobileMode;
  /**
   * Toont altijd de gsm-weergave, ook op een breed scherm. Handig voor een voorbeeld in een
   * kader. Het menu blijft dan binnen de shell.
   */
  compact?: boolean;
}

/** AppShell — layout met vaste zijbalk en scrollende inhoud. */
export const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    defaultCollapsed = false,
    collapsed,
    onCollapsedChange,
    mobileMode = "overlay",
    compact = false,
    className,
    children,
    onClickCapture,
    ...rest
  },
  ref
) {
  const [internal, setInternal] = React.useState(defaultCollapsed);
  const [mobileOpen, setMobileOpenState] = React.useState(false);
  const isCollapsed = collapsed ?? internal;
  // Op mobiel: na het sluiten gaat de focus terug naar de knop die het menu opende.
  const opener = React.useRef<HTMLElement | null>(null);
  const setMobileOpen = React.useCallback((open: boolean) => {
    if (open) opener.current = document.activeElement as HTMLElement | null;
    setMobileOpenState(open);
    if (!open && opener.current) {
      const terug = opener.current;
      opener.current = null;
      window.requestAnimationFrame(() => terug.focus());
    }
  }, []);
  useEscapeKey(() => setMobileOpen(false), mobileOpen);

  const setCollapsed = (next: boolean) => {
    if (collapsed === undefined) setInternal(next);
    onCollapsedChange?.(next);
  };

  return (
    <ShellContext.Provider value={{ collapsed: isCollapsed, setCollapsed, mobileOpen, setMobileOpen, compact }}>
      <div
        ref={ref}
        className={cn("ui-shell flex min-h-[100vh] bg-bg max-[860px]:[--lui-shell-drawer:min(82vw,_300px)] data-[compact]:min-h-0 data-[compact]:overflow-hidden data-[compact]:[container-type:inline-size] data-[compact]:[contain:layout_paint] data-[compact]:[--lui-shell-drawer:min(82cqw,_300px)]", isCollapsed && "", mobileOpen && "ui-shell-open", className)}
        data-mobile-mode={mobileMode}
        data-compact={compact ? "" : undefined}
        onClickCapture={(event) => {
          onClickCapture?.(event);
          // Bij "push" en "reveal" ligt er geen laag over de pagina: een klik op de
          // weggeschoven pagina sluit het menu, zonder dat de klik zelf iets doet.
          if (!mobileOpen || mobileMode === "overlay") return;
          if (!(event.target as Element).closest?.(".ui-shell-main")) return;
          event.preventDefault();
          event.stopPropagation();
          setMobileOpen(false);
        }}
        {...rest}
      >
        {children}
        <div
          className={cn("hidden fixed inset-0 z-[65] bg-overlay [backdrop-filter:blur(2px)] opacity-[0] pointer-events-none [transition:opacity_var(--dur-slow)_var(--ease)] max-[860px]:block max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:hidden max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:hidden [.ui-shell[data-compact]_&]:block [.ui-shell[data-compact][data-mobile-mode='push']_&]:hidden [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:hidden", mobileOpen && "max-[860px]:opacity-[1] max-[860px]:pointer-events-auto [.ui-shell[data-compact]_&]:opacity-[1] [.ui-shell[data-compact]_&]:pointer-events-auto")}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      </div>
    </ShellContext.Provider>
  );
});

export interface SidebarTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Toegankelijke naam van de knop. */
  label?: string;
}

/**
 * SidebarTrigger — menuknop die de Sidebar op gsm laat inschuiven; op desktop onzichtbaar.
 * Zet hem in je pagina als je geen Topbar gebruikt (Topbar heeft er al een).
 */
export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(function SidebarTrigger(
  { label = "Menu openen", className, onClick, children, ...rest },
  ref
) {
  const shell = useShell();
  return (
    <button
      ref={ref}
      type="button"
      className={cn("hidden place-items-center w-[40px] h-[40px] ml-[-6px] border-0 bg-transparent text-text-2 rounded-sm cursor-pointer flex-none hover:bg-surface-3 hover:text-text max-[860px]:grid [.ui-shell[data-compact]_&]:grid", className)}
      aria-label={label}
      aria-expanded={shell.mobileOpen}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) shell.setMobileOpen(true);
      }}
      {...rest}
    >
      {children ?? <Icon name="menu" size={20} />}
    </button>
  );
});

export const AppMain = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function AppMain({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("ui-shell-main flex-1 min-w-0 flex flex-col max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:relative max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:z-[1] max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:bg-bg max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:[transition:transform_.26s_var(--ease),_border-radius_.26s_var(--ease),_box-shadow_.26s_var(--ease)] max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:relative max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:z-[1] max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:bg-bg max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:[transition:transform_.26s_var(--ease),_border-radius_.26s_var(--ease),_box-shadow_.26s_var(--ease)] max-[860px]:[.ui-shell[data-mobile-mode='push'].ui-shell-open_&]:[transform:translateX(var(--lui-shell-drawer))] max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:[transform:translateX(var(--lui-shell-drawer))_scale(.86)] max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:[transform-origin:left_center] max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:rounded-xl max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:shadow-xl max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:overflow-hidden max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:cursor-pointer max-[860px]:[.ui-shell[data-mobile-mode='reveal'].ui-shell-open_&]:[&>*]:pointer-events-none [.ui-shell[data-compact][data-mobile-mode='push']_&]:relative [.ui-shell[data-compact][data-mobile-mode='push']_&]:z-[1] [.ui-shell[data-compact][data-mobile-mode='push']_&]:bg-bg [.ui-shell[data-compact][data-mobile-mode='push']_&]:[transition:transform_.26s_var(--ease),_border-radius_.26s_var(--ease),_box-shadow_.26s_var(--ease)] [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:relative [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:z-[1] [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:bg-bg [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:[transition:transform_.26s_var(--ease),_border-radius_.26s_var(--ease),_box-shadow_.26s_var(--ease)] [.ui-shell[data-compact][data-mobile-mode='push'].ui-shell-open_&]:[transform:translateX(var(--lui-shell-drawer))] [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:[transform:translateX(var(--lui-shell-drawer))_scale(.86)] [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:[transform-origin:left_center] [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:rounded-xl [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:shadow-xl [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:overflow-hidden [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:cursor-pointer [.ui-shell[data-compact][data-mobile-mode='reveal'].ui-shell-open_&]:[&>*]:pointer-events-none motion-reduce:[transition:none]!", className)} {...rest} />;
  }
);

export interface TopbarProps extends React.HTMLAttributes<HTMLElement> {
  /** Verbergt de hamburgerknop op mobiel. */
  hideMenuButton?: boolean;
}

/** Topbar — plakkende bovenbalk met menuknop op mobiel. */
export const Topbar = React.forwardRef<HTMLElement, TopbarProps>(function Topbar(
  { hideMenuButton, className, children, ...rest },
  ref
) {
  const shell = React.useContext(ShellContext);

  return (
    <header ref={ref} className={cn("h-[var(--topbar-h)] flex-none flex items-center gap-[18px] py-0 px-[22px] border-b border-solid border-b-border bg-[color:color-mix(in_srgb,_var(--surface)_82%,_transparent)] [backdrop-filter:blur(8px)] sticky top-0 z-[var(--z-sticky)] max-[860px]:py-0 max-[860px]:px-[14px] max-[860px]:gap-[12px] [.ui-shell[data-compact]_&]:py-0 [.ui-shell[data-compact]_&]:px-[14px] [.ui-shell[data-compact]_&]:gap-[12px]", className)} {...rest}>
      {!hideMenuButton && shell && (
        <button
          type="button"
          className="hidden place-items-center w-[40px] h-[40px] ml-[-6px] border-0 bg-transparent text-text-2 rounded-sm cursor-pointer flex-none hover:bg-surface-3 hover:text-text max-[860px]:grid [.ui-shell[data-compact]_&]:grid"
          aria-label="Menu openen"
          aria-expanded={shell.mobileOpen}
          onClick={() => shell.setMobileOpen(true)}
        >
          <Icon name="menu" size={20} />
        </button>
      )}
      {children}
    </header>
  );
});

export const TopbarSpacer = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function TopbarSpacer({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex-1", className)} {...rest} />;
  }
);

export interface TopbarSearchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Sneltoets rechts in het veld, bv. "⌘K". */
  shortcut?: React.ReactNode;
}

export const TopbarSearch = React.forwardRef<HTMLInputElement, TopbarSearchProps>(
  function TopbarSearch({ shortcut, className, placeholder = "Zoeken…", ...rest }, ref) {
    return (
      <div className={cn("flex-1 max-w-[540px] my-0 mx-auto flex items-center gap-[10px] bg-surface-3 border border-solid border-transparent rounded-md py-[9px] px-[14px] [transition:background_var(--dur),_border-color_var(--dur)] text-text-3 focus-within:bg-surface focus-within:border-accent-border focus-within:shadow-ring [&_input]:flex-1 [&_input]:min-w-0 [&_input]:border-0 [&_input]:outline-none [&_input]:bg-transparent [&_input]:text-base [&_input]:text-text [&_input::placeholder]:text-text-3 max-[860px]:hidden [.ui-shell[data-compact]_&]:hidden", className)}>
        <Icon name="search" size={16} />
        <input ref={ref} placeholder={placeholder} {...rest} />
        {shortcut && <span className="flex-none text-[11px] font-semibold py-[2px] px-[7px] rounded-xs bg-surface border border-solid border-border text-text-3">{shortcut}</span>}
      </div>
    );
  }
);

export interface ContentProps extends React.HTMLAttributes<HTMLElement> {
  /** Volle breedte in plaats van de standaard maximumbreedte. */
  wide?: boolean;
}

/** Content — gecentreerde inhoudskolom met binnenmarge. */
export const Content = React.forwardRef<HTMLElement, ContentProps>(function Content(
  { wide, className, ...rest },
  ref
) {
  return <main ref={ref} className={cn("p-[32px] w-full max-w-[var(--maxw)] my-0 mx-auto flex-1 min-w-0 max-[860px]:py-[20px] max-[860px]:px-[16px] [.ui-shell[data-compact]_&]:py-[20px] [.ui-shell[data-compact]_&]:px-[16px] max-[480px]:py-[16px] max-[480px]:px-[13px]", wide && "max-w-full", className)} {...rest} />;
});

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Knoppen rechts van de titel. */
  actions?: React.ReactNode;
  /** Kruimelpad boven de titel. */
  breadcrumb?: React.ReactNode;
}

/** PageHeader — titel, omschrijving en acties bovenaan een pagina. */
export const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(function PageHeader(
  { title, description, actions, breadcrumb, className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("mb-[26px] flex flex-col gap-[10px]", className)} {...rest}>
      {breadcrumb && <div className="">{breadcrumb}</div>}
      <div className="flex items-start gap-[16px] max-[860px]:flex-col max-[860px]:items-stretch [.ui-shell[data-compact]_&]:flex-col [.ui-shell[data-compact]_&]:items-stretch">
        <div className="flex-1 min-w-0">
          <h1 className="text-[25px] font-[650] tracking-[-0.02em] text-text max-[860px]:text-[22px] [.ui-shell[data-compact]_&]:text-[22px] max-[480px]:text-[20px]">{title}</h1>
          {description && <p className="mt-[5px] text-[14.5px] text-text-2">{description}</p>}
        </div>
        {actions && <div className="flex gap-[10px] flex-none flex-wrap max-[860px]:[&>*]:flex-1 max-[860px]:[&>*]:justify-center [.ui-shell[data-compact]_&]:[&>*]:flex-1 [.ui-shell[data-compact]_&]:[&>*]:justify-center">{actions}</div>}
      </div>
      {children}
    </div>
  );
});
