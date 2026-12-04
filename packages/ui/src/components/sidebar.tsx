"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-sidebar", mobileOpen && "lui-sidebar-open", className)}
      data-collapsed={collapsed ? "" : undefined}
      data-tone={tone === "inverted" ? "inverted" : undefined}
      data-variant={variant === "floating" ? "floating" : undefined}
      {...rest}
    >
      <button
        type="button"
        className="lui-sidebar-mobile-close"
        aria-label="Menu sluiten"
        onClick={() => setMobileOpen(false)}
      >
        <Icon name="x" size={18} />
      </button>
      {children}
      {!hideCollapse && (
        <button
          type="button"
          className="lui-sidebar-collapse"
          aria-label={collapsed ? "Zijbalk uitklappen" : "Zijbalk inklappen"}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name={collapsed ? "chevronsRight" : "chevronsLeft"} size={17} />
          <span className="lui-sidebar-label">Inklappen</span>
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
    <div ref={ref} className={cn("lui-sidebar-brand", className)} {...rest}>
      {logo && <span className="lui-sidebar-mark">{logo}</span>}
      <span className="lui-sidebar-brand-text lui-sidebar-label">
        <span className="lui-sidebar-brand-name">{name}</span>
        {subtitle && <span className="lui-sidebar-brand-sub">{subtitle}</span>}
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
      <nav ref={ref} className={cn("lui-sidebar-nav", className)} {...rest} />
    </SidebarNavContext.Provider>
  );
});

export const SidebarSection = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SidebarSection({ className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cn("lui-sidebar-section lui-sidebar-label", className)} {...rest}>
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
      className={cn("lui-sidebar-item", className)}
      {...rest}
    >
      {slot.wrap(
        <>
          {icon && <span className="lui-sidebar-item-icon">{icon}</span>}
          <span className="lui-sidebar-item-label lui-sidebar-label">{slot.inner}</span>
          {badge !== undefined && <span className="lui-sidebar-item-badge lui-sidebar-label">{badge}</span>}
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
    <div ref={ref} className={cn("lui-sidebar-group", className)} data-open={open ? "" : undefined} {...rest}>
      <button
        type="button"
        className="lui-sidebar-item lui-sidebar-group-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        data-active={active ? "" : undefined}
        onClick={toggle}
      >
        {icon && <span className="lui-sidebar-item-icon">{icon}</span>}
        <span className="lui-sidebar-item-label lui-sidebar-label">{label}</span>
        {badge !== undefined && <span className="lui-sidebar-item-badge lui-sidebar-label">{badge}</span>}
        <span className="lui-sidebar-group-chevron lui-sidebar-label" aria-hidden="true">
          <Icon name="chevronDown" size={15} />
        </span>
      </button>
      <div id={panelId} className="lui-sidebar-group-panel" role="group" aria-hidden={!open || undefined}>
        <div className="lui-sidebar-group-inner">{children}</div>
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
      className={cn("lui-sidebar-subitem lui-sidebar-label", className)}
      {...rest}
    />
  );
});

export const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SidebarFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("lui-sidebar-footer", className)} {...rest} />;
  }
);
