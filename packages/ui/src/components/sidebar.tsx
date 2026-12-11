"use client";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { Slot, slotChildren } from "../lib/slot";
import { Icon } from "../icons/icon";
import { useShell } from "./app-shell";
import { Tooltip } from "./tooltip";

interface SidebarPanelState {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  content: React.ReactNode;
}
interface SidebarContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  openPanel: (panel: SidebarPanelState) => void;
  /** Sluit het uitschuifmenu op gsm, bv. na een klik op een bestemming. */
  closeMobile: () => void;
  /** Kleur van de namen die verschijnen bij een ingeklapte rail. */
  tooltipTone: "default" | "accent";
}
const SidebarContext = React.createContext<SidebarContextValue | null>(null);
const useSidebar = () => React.useContext(SidebarContext);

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
  /** Waar de inklapknop staat: onderaan (standaard) of bovenaan naast het merk. */
  collapsePlacement?: "bottom" | "top";
  /** Tekst voor de knop terug uit een doorklikpaneel. */
  backLabel?: string;
  /**
   * Een ingeklapte rail klapt tijdelijk open zolang de muis of de focus erin staat.
   * Hij schuift dan over de pagina heen, zonder die te verplaatsen.
   */
  expandOnHover?: boolean;
  /** "accent": de namen bij een ingeklapte rail in de accentkleur. */
  tooltipTone?: "default" | "accent";
}

/** Breekpunt waarop de zijbalk een uitschuifpaneel wordt (zelfde als in sidebar.css). */
const MOBIEL = "(max-width: 860px)";
function useMobiel(compact = false): boolean {
  const [mobiel, setMobiel] = React.useState(false);
  React.useEffect(() => {
    if (compact) return setMobiel(true);
    if (typeof window.matchMedia !== "function") return;
    const lijst = window.matchMedia(MOBIEL);
    const zet = () => setMobiel(lijst.matches);
    zet();
    lijst.addEventListener?.("change", zet);
    return () => lijst.removeEventListener?.("change", zet);
  }, [compact]);
  return compact || mobiel;
}

/** Sidebar — vaste navigatiekolom; op mobiel een uitschuifbaar paneel. */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    hideCollapse,
    tone = "surface",
    variant = "default",
    collapsePlacement = "bottom",
    backLabel = "Terug",
    expandOnHover = false,
    tooltipTone = "default",
    className,
    children,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onPointerDown,
    ...rest
  },
  ref
) {
  const { collapsed: shellCollapsed, setCollapsed, mobileOpen, setMobileOpen, compact } = useShell();
  // Op gsm schuift de zijbalk altijd volledig in: daar bestaat geen ingeklapte rail.
  const mobiel = useMobiel(compact);
  // Uitklappen bij hover: een ingeklapte rail kijkt even open over de pagina.
  const [peek, setPeek] = React.useState(false);
  const peekTimer = React.useRef<number | undefined>(undefined);
  // Focus na een muisklik telt niet: alleen toetsenbordfocus houdt de rail open.
  const viaMuis = React.useRef(false);
  const toetsFocus = React.useRef(false);
  const kanPeeken = expandOnHover && shellCollapsed && !mobiel;
  React.useEffect(() => {
    if (!kanPeeken) setPeek(false);
  }, [kanPeeken]);
  React.useEffect(() => () => window.clearTimeout(peekTimer.current), []);
  const peeking = kanPeeken && peek;
  const collapsed = shellCollapsed && !mobiel && !peeking;
  const closeRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (mobileOpen && mobiel) closeRef.current?.focus();
  }, [mobileOpen, mobiel]);
  const [panel, setPanel] = React.useState<SidebarPanelState | null>(null);
  const backRef = React.useRef<HTMLButtonElement>(null);
  const returnFocus = React.useRef<HTMLElement | null>(null);

  const openPanel = React.useCallback(
    (next: SidebarPanelState) => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      if (collapsed) setCollapsed(false);
      setPanel(next);
    },
    [collapsed, setCollapsed]
  );
  const closePanel = () => {
    setPanel(null);
    window.requestAnimationFrame(() => returnFocus.current?.focus());
  };
  React.useEffect(() => {
    if (panel) backRef.current?.focus();
  }, [panel]);
  // Inklappen sluit een open paneel.
  React.useEffect(() => {
    if (collapsed) setPanel(null);
  }, [collapsed]);

  const closeMobile = React.useCallback(() => {
    if (mobiel && mobileOpen) setMobileOpen(false);
  }, [mobiel, mobileOpen, setMobileOpen]);
  const context = React.useMemo(
    () => ({ collapsed, setCollapsed, openPanel, closeMobile, tooltipTone }),
    [collapsed, setCollapsed, openPanel, closeMobile, tooltipTone]
  );

  const collapseButton = !hideCollapse && (
    <button
      type="button"
      className={cn("lui-sidebar-collapse", collapsePlacement === "top" && "lui-sidebar-collapse-top")}
      aria-label={collapsed ? "Zijbalk uitklappen" : peeking ? "Zijbalk vastzetten" : "Zijbalk inklappen"}
      aria-expanded={!collapsed}
      onClick={() => setCollapsed(peeking ? false : !collapsed)}
    >
      <Icon name={collapsed || peeking ? "chevronsRight" : "chevronsLeft"} size={collapsePlacement === "top" ? 15 : 17} />
      {collapsePlacement === "bottom" && <span className="lui-sidebar-label">{peeking ? "Vastzetten" : "Inklappen"}</span>}
    </button>
  );

  return (
    <aside
      ref={ref}
      className={cn("lui-sidebar", mobileOpen && "lui-sidebar-open", className)}
      data-collapsed={collapsed ? "" : undefined}
      data-peek={peeking ? "" : undefined}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (!kanPeeken) return;
        window.clearTimeout(peekTimer.current);
        peekTimer.current = window.setTimeout(() => setPeek(true), 120);
      }}
      onMouseLeave={(event) => {
        onMouseLeave?.(event);
        window.clearTimeout(peekTimer.current);
        // Blijft open zolang er met het toetsenbord in gewerkt wordt.
        if (!(toetsFocus.current && event.currentTarget.contains(document.activeElement))) setPeek(false);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        viaMuis.current = true;
        window.setTimeout(() => (viaMuis.current = false), 0);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        toetsFocus.current = !viaMuis.current;
        if (kanPeeken && toetsFocus.current) setPeek(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        toetsFocus.current = false;
        setPeek(false);
      }}
      data-tone={tone === "inverted" ? "inverted" : undefined}
      data-variant={variant === "floating" ? "floating" : undefined}
      {...rest}
    >
      <button
        ref={closeRef}
        type="button"
        className="lui-sidebar-mobile-close"
        aria-label="Menu sluiten"
        onClick={() => setMobileOpen(false)}
      >
        <Icon name="x" size={18} />
      </button>
      {collapsePlacement === "top" && collapseButton}
      <SidebarContext.Provider value={context}>
        <div className="lui-sidebar-views" data-panel={panel ? "" : undefined}>
          <div className="lui-sidebar-view lui-sidebar-view-main" inert={panel ? true : undefined}>
            {children}
            {collapsePlacement === "bottom" && collapseButton}
          </div>
          <div className="lui-sidebar-view lui-sidebar-view-panel" inert={panel ? undefined : true}>
            {panel && (
              <>
                <div className="lui-sidebar-panel-head">
                  <button ref={backRef} type="button" className="lui-sidebar-back" aria-label={backLabel} onClick={closePanel}>
                    <Icon name="chevronLeft" size={17} />
                  </button>
                  <span className="lui-sidebar-panel-titles">
                    <span className="lui-sidebar-panel-title">{panel.title}</span>
                    {panel.subtitle && <span className="lui-sidebar-panel-sub">{panel.subtitle}</span>}
                  </span>
                </div>
                <div className="lui-sidebar-panel-body">{panel.content}</div>
              </>
            )}
          </div>
        </div>
      </SidebarContext.Provider>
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
  /** Telling of status rechts; in de ingeklapte rail wordt het een bolletje op het icoon. */
  badge?: React.ReactNode;
  /** Toont rechts een bolletje (bv. "nieuw") zonder getal. */
  dot?: boolean;
  /** Tekst in de tooltip van de ingeklapte rail. Standaard de tekst van het item. */
  tooltip?: string;
  /**
   * Opent een doorklikpaneel in de sidebar (met een terugknop) in plaats van te navigeren,
   * bv. een lijst berichten.
   */
  panel?: { title: React.ReactNode; subtitle?: React.ReactNode; content: React.ReactNode };
  asChild?: boolean;
}

export const SidebarItem = React.forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { icon, active, badge, dot, tooltip, panel, asChild, className, children, onClick, ...rest },
  ref
) {
  const sidebar = useSidebar();
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const slot = slotChildren(asChild, children);
  const tip = tooltip ?? (typeof slot.inner === "string" ? slot.inner : undefined);

  const item = (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      aria-current={active ? "page" : undefined}
      aria-haspopup={panel ? "true" : undefined}
      data-active={active ? "" : undefined}
      data-marked={badge !== undefined || dot ? "" : undefined}
      className={cn("lui-sidebar-item", className)}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // Een bestemming kiezen sluit het menu op gsm; een doorklikpaneel blijft erin openen.
        if (panel) sidebar?.openPanel(panel);
        else sidebar?.closeMobile();
      }}
      {...rest}
    >
      {slot.wrap(
        <>
          {icon && <span className="lui-sidebar-item-icon">{icon}</span>}
          <span className="lui-sidebar-item-label lui-sidebar-label">{slot.inner}</span>
          {badge !== undefined && <span className="lui-sidebar-item-badge lui-sidebar-label">{badge}</span>}
          {dot && badge === undefined && <span className="lui-sidebar-item-dot lui-sidebar-label" aria-hidden="true" />}
        </>
      )}
    </Comp>
  );

  if (!tip || !sidebar) return item;
  return (
    <Tooltip content={tip} side="right" tone={sidebar.tooltipTone} disabled={!sidebar.collapsed}>
      {item}
    </Tooltip>
  );
});

export interface SidebarSwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children"> {
  icon?: React.ReactNode;
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** SidebarSwitch — een rij die zelf een schakelaar is (role="switch"), bv. voor de nachtmodus. */
export const SidebarSwitch = React.forwardRef<HTMLButtonElement, SidebarSwitchProps>(function SidebarSwitch(
  { icon, label, checked, defaultChecked = false, onCheckedChange, className, onClick, ...rest },
  ref
) {
  const sidebar = useSidebar();
  const [own, setOwn] = React.useState(defaultChecked);
  const on = checked ?? own;
  const row = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={cn("lui-sidebar-item lui-sidebar-switch", className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (checked === undefined) setOwn(!on);
        onCheckedChange?.(!on);
      }}
      {...rest}
    >
      {icon && <span className="lui-sidebar-item-icon">{icon}</span>}
      <span className="lui-sidebar-item-label lui-sidebar-label">{label}</span>
      <span className="lui-sidebar-switch-track lui-sidebar-label" data-on={on ? "" : undefined} aria-hidden="true">
        <span className="lui-sidebar-switch-thumb" />
      </span>
    </button>
  );
  if (!sidebar) return row;
  return (
    <Tooltip content={label} side="right" tone={sidebar.tooltipTone} disabled={!sidebar.collapsed}>
      {row}
    </Tooltip>
  );
});

export interface SidebarSearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Sneltoets die rechts getoond wordt, bv. "⌘K". */
  shortcut?: React.ReactNode;
}

/** SidebarSearch — zoekveld bovenaan; in de ingeklapte rail een knop die de sidebar openklapt en focust. */
export const SidebarSearch = React.forwardRef<HTMLInputElement, SidebarSearchProps>(function SidebarSearch(
  { shortcut, placeholder = "Zoeken", className, "aria-label": ariaLabel, ...rest },
  ref
) {
  const sidebar = useSidebar();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  const label = ariaLabel ?? placeholder;

  if (sidebar?.collapsed) {
    return (
      <Tooltip content={label} side="right" tone={sidebar.tooltipTone}>
        <button
          type="button"
          className={cn("lui-sidebar-item lui-sidebar-search-button", className)}
          aria-label={label}
          onClick={() => {
            sidebar.setCollapsed(false);
            window.setTimeout(() => inputRef.current?.focus(), 240);
          }}
        >
          <span className="lui-sidebar-item-icon">
            <Icon name="search" />
          </span>
        </button>
      </Tooltip>
    );
  }

  return (
    <label className={cn("lui-sidebar-search", className)}>
      <Icon name="search" size={16} />
      <input ref={setRefs} type="search" placeholder={placeholder} aria-label={label} {...rest} />
      {shortcut && <kbd className="lui-sidebar-search-kbd">{shortcut}</kbd>}
    </label>
  );
});

export interface SidebarUserProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "name"> {
  /** Avatar of initialen. */
  avatar: React.ReactNode;
  name: React.ReactNode;
  /** Tweede regel, bv. e-mail of gebruikersnaam. */
  detail?: React.ReactNode;
}

/** SidebarUser — profielregel onderaan; ingeklapt blijft alleen de avatar. */
export const SidebarUser = React.forwardRef<HTMLButtonElement, SidebarUserProps>(function SidebarUser(
  { avatar, name, detail, className, ...rest },
  ref
) {
  return (
    <button ref={ref} type="button" className={cn("lui-sidebar-user", className)} {...rest}>
      <span className="lui-sidebar-user-avatar">{avatar}</span>
      <span className="lui-sidebar-user-text lui-sidebar-label">
        <span className="lui-sidebar-user-name">{name}</span>
        {detail && <span className="lui-sidebar-user-detail">{detail}</span>}
      </span>
      <span className="lui-sidebar-user-chevron lui-sidebar-label" aria-hidden="true">
        <Icon name="chevronsUpDown" size={15} />
      </span>
    </button>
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
  /**
   * Toont de subitems als zwevend paneel naast de zijbalk in plaats van eronder.
   * Bij een ingeklapte zijbalk gebeurt dat altijd, zodat de subitems bereikbaar blijven.
   */
  flyout?: boolean;
}

/** SidebarGroup — item dat openklapt naar subitems (SidebarSubItem), of ze naast de zijbalk toont. */
export const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(
  { label, icon, active, badge, defaultOpen = false, open: openProp, onOpenChange, flyout, className, children, ...rest },
  ref
) {
  const nav = React.useContext(SidebarNavContext);
  const sidebar = useSidebar();
  const id = React.useId();
  const panelId = `${id}-panel`;
  const flyId = `${id}-flyout`;
  const alsFlyout = Boolean(flyout || sidebar?.collapsed);
  const [fly, setFly] = React.useState<{ top: number; left: number } | null>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const paneel = React.useRef<HTMLDivElement>(null);

  // Dicht bij Escape, een klik ernaast of als de zijbalk van vorm verandert.
  React.useEffect(() => {
    if (!fly) return;
    const opToets = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setFly(null);
      trigger.current?.focus();
    };
    const opKlik = (e: PointerEvent) => {
      const doel = e.target as Node;
      if (paneel.current?.contains(doel) || trigger.current?.contains(doel)) return;
      setFly(null);
    };
    document.addEventListener("keydown", opToets);
    document.addEventListener("pointerdown", opKlik);
    requestAnimationFrame(() => paneel.current?.querySelector<HTMLElement>("button, a")?.focus());
    return () => {
      document.removeEventListener("keydown", opToets);
      document.removeEventListener("pointerdown", opKlik);
    };
  }, [fly]);
  React.useEffect(() => {
    if (!alsFlyout) setFly(null);
  }, [alsFlyout]);
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
  const accordion = Boolean(nav?.accordion);

  const open = openProp ?? (accordion ? (nav!.openGroup === undefined ? defaultOpen : nav!.openGroup === id) : ownOpen);

  const toggle = () => {
    if (alsFlyout) {
      const r = trigger.current?.getBoundingClientRect();
      setFly((f) => (f || !r ? null : { top: Math.max(8, Math.min(r.top - 6, window.innerHeight - 260)), left: r.right + 10 }));
      return;
    }
    const next = !open;
    if (openProp === undefined) {
      if (accordion) nav!.setOpenGroup(next ? id : null);
      else setOwnOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div
      ref={ref}
      className={cn("lui-sidebar-group", className)}
      data-open={open && !alsFlyout ? "" : undefined}
      data-flyout={alsFlyout ? "" : undefined}
      {...rest}
    >
      <button
        ref={trigger}
        type="button"
        className="lui-sidebar-item lui-sidebar-group-trigger"
        aria-expanded={alsFlyout ? Boolean(fly) : open}
        aria-controls={alsFlyout ? (fly ? flyId : undefined) : panelId}
        aria-haspopup={alsFlyout ? "true" : undefined}
        data-flyout-open={fly ? "" : undefined}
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
      <div id={panelId} className="lui-sidebar-group-panel" role="group" aria-hidden={!open || alsFlyout || undefined}>
        <div className="lui-sidebar-group-inner">{!alsFlyout && children}</div>
      </div>
      {fly &&
        createPortal(
          <div
            ref={paneel}
            id={flyId}
            className="lui-sidebar-flyout"
            role="group"
            aria-labelledby={`${id}-flytitel`}
            style={{ top: fly.top, left: fly.left }}
            onClick={(e) => {
              // Een keuze maken sluit het paneel.
              if ((e.target as HTMLElement).closest("button, a")) setFly(null);
            }}
          >
            <p className="lui-sidebar-flyout-title" id={`${id}-flytitel`}>
              {label}
            </p>
            {children}
          </div>,
          document.body
        )}
    </div>
  );
});

export interface SidebarSubItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  /** Kleur van het bolletje, bv. om projecten te onderscheiden. */
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet";
  asChild?: boolean;
}

/** SidebarSubItem — item binnen een SidebarGroup, met een bolletje in plaats van een icoon. */
export const SidebarSubItem = React.forwardRef<HTMLButtonElement, SidebarSubItemProps>(function SidebarSubItem(
  { active, tone, asChild, className, onClick, ...rest },
  ref
) {
  const sidebar = useSidebar();
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) sidebar?.closeMobile();
      }}
      aria-current={active ? "page" : undefined}
      data-active={active ? "" : undefined}
      data-tone={tone}
      className={cn("lui-sidebar-subitem lui-sidebar-label", className)}
      {...rest}
    />
  );
});

/**
 * SidebarExpandedOnly — inhoud die alleen in de brede zijbalk past (een kaartje, een uitleg).
 * In de ingeklapte rail verdwijnt ze; op gsm staat ze er altijd.
 */
export function SidebarExpandedOnly({ children }: { children?: React.ReactNode }) {
  const sidebar = useSidebar();
  if (sidebar?.collapsed) return null;
  return <>{children}</>;
}

export const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function SidebarFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("lui-sidebar-footer", className)} {...rest} />;
  }
);
