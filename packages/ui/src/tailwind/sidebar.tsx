"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";
import { Icon } from "../icons/icon";
import { useShell } from "./app-shell";

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Verbergt de inklapknop onderaan. */
  hideCollapse?: boolean;
  /**
   * "surface" volgt de achtergrond van de app (standaard).
   * "inverted" geeft een donkere, teal-getinte rail — ook in lichtmodus.
   */
  tone?: "surface" | "inverted";
  /** "floating" maakt er een los paneel van met afgeronde hoeken en een marge rondom. */
  variant?: "default" | "floating";
}

/** Sidebar — vaste navigatiekolom; op mobiel een uitschuifbaar paneel. */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { hideCollapse, tone = "surface", variant = "default", className, children, ...rest },
  ref
) {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useShell();

  return (
    <aside
      ref={ref}
      className={cn("ui-sidebar [--lui-rail-w:var(--sidebar-w)] w-[var(--lui-rail-w)] flex-none bg-surface border-r border-solid border-r-border flex flex-col gap-[4px] py-[16px] px-[12px] sticky top-0 h-[100vh] overflow-x-hidden overflow-y-auto [transition:width_.22s_var(--ease)] data-[collapsed]:[--lui-rail-w:76px] data-[variant=floating]:m-[12px_0_12px_12px] data-[variant=floating]:top-[12px] data-[variant=floating]:h-[calc(100vh_-_24px)] data-[variant=floating]:border data-[variant=floating]:border-solid data-[variant=floating]:border-border data-[variant=floating]:rounded-2xl data-[variant=floating]:shadow-lg max-[860px]:[--lui-rail-w:min(82vw,_300px)] max-[860px]:fixed max-[860px]:top-0 max-[860px]:left-0 max-[860px]:h-[100dvh] max-[860px]:z-[var(--z-drawer)] max-[860px]:[transform:translateX(-100%)] max-[860px]:[transition:transform_.26s_var(--ease)] max-[860px]:shadow-xl max-[860px]:data-[collapsed]:[--lui-rail-w:min(82vw,_300px)] max-[860px]:data-[variant=floating]:m-0 max-[860px]:data-[variant=floating]:top-[12px] max-[860px]:data-[variant=floating]:left-[12px] max-[860px]:data-[variant=floating]:h-[calc(100dvh_-_24px)] max-[860px]:data-[variant=floating]:[transform:translateX(calc(-100%_-_24px))] data-[tone=inverted]:bg-[color:var(--sidebar-ink)] data-[tone=inverted]:border-r-[color:var(--sidebar-ink-border)] data-[tone=inverted]:text-[color:var(--sidebar-ink-text)]", mobileOpen && "max-[860px]:[transform:none] max-[860px]:[&.ui-sidebar[data-variant='floating']]:[transform:none]", className)}
      data-collapsed={collapsed ? "" : undefined}
      data-tone={tone === "inverted" ? "inverted" : undefined}
      data-variant={variant === "floating" ? "floating" : undefined}
      {...rest}
    >
      <button
        type="button"
        className="hidden max-[860px]:grid max-[860px]:place-items-center max-[860px]:absolute max-[860px]:top-[14px] max-[860px]:right-[12px] max-[860px]:w-[34px] max-[860px]:h-[34px] max-[860px]:border-0 max-[860px]:bg-transparent max-[860px]:text-text-3 max-[860px]:rounded-sm max-[860px]:cursor-pointer max-[860px]:hover:bg-surface-3 max-[860px]:hover:text-text [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)]"
        aria-label="Menu sluiten"
        onClick={() => setMobileOpen(false)}
      >
        <Icon name="x" size={18} />
      </button>
      {children}
      {!hideCollapse && (
        <button
          type="button"
          className="flex items-center gap-[12px] h-[40px] py-0 px-[12px] border-0 bg-transparent rounded-md text-text-3 text-[13px] font-[550] cursor-pointer mt-[6px] hover:bg-surface-3 hover:text-text [&_svg]:flex-none max-[860px]:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)]"
          aria-label={collapsed ? "Zijbalk uitklappen" : "Zijbalk inklappen"}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name={collapsed ? "chevronsRight" : "chevronsLeft"} size={17} />
          <span className="[.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">Inklappen</span>
        </button>
      )}
    </aside>
  );
});

export interface SidebarBrandProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Logo of merkteken links. */
  logo?: React.ReactNode;
  name: React.ReactNode;
  subtitle?: React.ReactNode;
}

export const SidebarBrand = React.forwardRef<HTMLDivElement, SidebarBrandProps>(function SidebarBrand(
  { logo, name, subtitle, className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex items-center gap-[11px] p-[4px_6px_12px]", className)} {...rest}>
      {logo && <span className="grid place-items-center w-[40px] h-[40px] flex-none rounded-md bg-accent text-accent-fg shadow-sm font-bold [&_svg]:w-[22px] [&_svg]:h-[22px]">{logo}</span>}
      <span className="flex flex-col min-w-0 [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">
        <span className="font-bold text-[16.5px] tracking-[-0.02em] text-text leading-[1.05] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-strong)]">{name}</span>
        {subtitle && <span className="text-[10.5px] font-semibold tracking-[.07em] uppercase text-text-3 mt-[2px] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)]">{subtitle}</span>}
      </span>
    </div>
  );
});

interface SidebarNavContextValue {
  accordion: boolean;
  /** undefined = nog niets aangeklikt: dan geldt defaultOpen van elke groep. */
  openGroup: string | null | undefined;
  setOpenGroup: (value: string | null) => void;
}
const SidebarNavContext = React.createContext<SidebarNavContextValue | null>(null);

export interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  /** Er staat telkens maar één SidebarGroup open: een andere openen klapt de vorige dicht. */
  accordion?: boolean;
}

export const SidebarNav = React.forwardRef<HTMLElement, SidebarNavProps>(function SidebarNav(
  { accordion = false, className, ...rest },
  ref
) {
  const [openGroup, setOpenGroup] = React.useState<string | null | undefined>(undefined);
  const context = React.useMemo(() => ({ accordion, openGroup, setOpenGroup }), [accordion, openGroup]);
  return (
    <SidebarNavContext.Provider value={context}>
      <nav ref={ref} className={cn("flex flex-col gap-[4px]", className)} {...rest} />
    </SidebarNavContext.Provider>
  );
});

export const SidebarSection = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SidebarSection({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cn("[.ui-sidebar[data-collapsed]_&]:h-0 [.ui-sidebar[data-collapsed]_&]:pt-0 [.ui-sidebar[data-collapsed]_&]:pb-0 text-[11px] font-[650] tracking-[.08em] uppercase text-text-3 p-[14px_12px_6px] overflow-hidden max-[860px]:[.ui-sidebar[data-collapsed]_&]:h-auto max-[860px]:[.ui-sidebar[data-collapsed]_&]:p-[14px_12px_6px] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto", className)} {...rest}>
        {children}
      </div>
    );
  }
);

export interface SidebarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  active?: boolean;
  /** Telling of status rechts. */
  badge?: React.ReactNode;
  asChild?: boolean;
}

export const SidebarItem = React.forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { icon, active, badge, asChild, className, children, ...rest },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const slot = slotChildren(asChild, children);

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      aria-current={active ? "page" : undefined}
      data-active={active ? "" : undefined}
      className={cn("ui-sidebar-item relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)]", className)}
      {...rest}
    >
      {slot.wrap(
        <>
          {icon && <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">{icon}</span>}
          <span className="flex-1 min-w-0 overflow-hidden text-ellipsis [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">{slot.inner}</span>
          {badge !== undefined && <span className="flex-none inline-grid place-items-center min-w-[20px] h-[20px] py-0 px-[6px] rounded-full text-[11px] font-bold bg-surface-3 text-text-2 [.ui-sidebar-item:hover_&]:bg-surface [.ui-sidebar-item[data-active]_&]:bg-accent-border [.ui-sidebar-item[data-active]_&]:text-accent-active [.ui-sidebar[data-tone='inverted']_&]:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">{badge}</span>}
        </>
      )}
    </Comp>
  );
});

export interface SidebarGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onToggle"> {
  /** Tekst van de groep (de knop die open- en dichtklapt). */
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** Markeert de groep, bv. omdat een van zijn subitems de huidige pagina is. */
  active?: boolean;
  /** Telling of status rechts, voor de pijl. */
  badge?: React.ReactNode;
  /** Begint open (ongecontroleerd). Geef het in een accordion-nav aan hoogstens één groep. */
  defaultOpen?: boolean;
  /** Gecontroleerd open of dicht. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** SidebarGroup — item dat openklapt naar subitems (SidebarSubItem). */
export const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(
  { label, icon, active, badge, defaultOpen = false, open: openProp, onOpenChange, className, children, ...rest },
  ref
) {
  const nav = React.useContext(SidebarNavContext);
  const id = React.useId();
  const panelId = `${id}-panel`;
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const accordion = Boolean(nav?.accordion);

  const open = openProp ?? (accordion ? (nav!.openGroup === undefined ? defaultOpen : nav!.openGroup === id) : ownOpen);

  const toggle = () => {
    const next = !open;
    if (openProp === undefined) {
      if (accordion) nav!.setOpenGroup(next ? id : null);
      else setOwnOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div ref={ref} className={cn("ui-sidebar-group flex flex-col", className)} data-open={open ? "" : undefined} {...rest}>
      <button
        type="button"
        className="ui-sidebar-item ui-sidebar-group-trigger relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)]"
        aria-expanded={open}
        aria-controls={panelId}
        data-active={active ? "" : undefined}
        onClick={toggle}
      >
        {icon && <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">{icon}</span>}
        <span className="flex-1 min-w-0 overflow-hidden text-ellipsis [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">{label}</span>
        {badge !== undefined && <span className="flex-none inline-grid place-items-center min-w-[20px] h-[20px] py-0 px-[6px] rounded-full text-[11px] font-bold bg-surface-3 text-text-2 [.ui-sidebar-item:hover_&]:bg-surface [.ui-sidebar-item[data-active]_&]:bg-accent-border [.ui-sidebar-item[data-active]_&]:text-accent-active [.ui-sidebar[data-tone='inverted']_&]:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto">{badge}</span>}
        <span className="inline-flex flex-none text-text-3 [.ui-sidebar-group[data-open]>.ui-sidebar-group-trigger_&]:[transform:rotate(180deg)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto" aria-hidden="true">
          <Icon name="chevronDown" size={15} />
        </span>
      </button>
      <div id={panelId} className="ui-sidebar-group-panel grid grid-rows-[0fr] invisible [transition:grid-template-rows_var(--dur-slow)_var(--ease),_visibility_0s_var(--dur-slow)] [.ui-sidebar-group[data-open]>&]:grid-rows-[1fr] [.ui-sidebar-group[data-open]>&]:visible [.ui-sidebar-group[data-open]>&]:[transition:grid-template-rows_var(--dur-slow)_var(--ease)] [.ui-sidebar[data-collapsed]_&]:grid-rows-[0fr] [.ui-sidebar[data-collapsed]_&]:invisible" role="group" aria-hidden={!open || undefined}>
        <div className="min-h-0 overflow-hidden flex flex-col gap-[2px] [.ui-sidebar-group[data-open]>.ui-sidebar-group-panel>&]:p-[2px_0_4px]">{children}</div>
      </div>
    </div>
  );
});

export interface SidebarSubItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  asChild?: boolean;
}

/** SidebarSubItem — item binnen een SidebarGroup, met een bolletje in plaats van een icoon. */
export const SidebarSubItem = React.forwardRef<HTMLButtonElement, SidebarSubItemProps>(function SidebarSubItem(
  { active, asChild, className, ...rest },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      aria-current={active ? "page" : undefined}
      data-active={active ? "" : undefined}
      className={cn("relative flex items-center w-full min-h-[38px] p-[0_12px_0_44px] border-0 bg-transparent rounded-md text-text-2 text-sm font-medium cursor-pointer text-left no-underline before:content-[''] before:absolute before:left-[20px] before:top-[50%] before:w-[5px] before:h-[5px] before:mt-[-2.5px] before:rounded-full before:bg-text-3 before:opacity-[.7] before:[transition:background_var(--dur-fast),_transform_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:bg-accent data-[active]:before:opacity-[1] data-[active]:before:[transform:scale(1.3)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:before:bg-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto", className)}
      {...rest}
    />
  );
});

export const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SidebarFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("mt-auto pt-[8px] flex flex-col gap-[4px] [.ui-sidebar[data-tone='inverted']_&]:border-t [.ui-sidebar[data-tone='inverted']_&]:border-solid [.ui-sidebar[data-tone='inverted']_&]:border-t-[color:var(--sidebar-ink-border)]", className)} {...rest} />;
  }
);
