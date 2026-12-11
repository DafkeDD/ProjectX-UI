"use client";
import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "./tw";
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
      className={cn("ui-sidebar-collapse flex items-center gap-[12px] h-[40px] py-0 px-[12px] border-0 bg-transparent rounded-md text-text-3 text-[13px] font-[550] cursor-pointer mt-[6px] hover:bg-surface-3 hover:text-text [&_svg]:flex-none max-[860px]:hidden [.ui-shell[data-compact]_&]:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)]", collapsePlacement === "top" && "ui-sidebar-collapse-top [&.ui-sidebar-collapse]:absolute [&.ui-sidebar-collapse]:top-[22px] [&.ui-sidebar-collapse]:right-[12px] [&.ui-sidebar-collapse]:z-[2] [&.ui-sidebar-collapse]:w-[28px] [&.ui-sidebar-collapse]:h-[28px] [&.ui-sidebar-collapse]:p-0 [&.ui-sidebar-collapse]:m-0 [&.ui-sidebar-collapse]:justify-center [&.ui-sidebar-collapse]:border [&.ui-sidebar-collapse]:border-solid [&.ui-sidebar-collapse]:border-border [&.ui-sidebar-collapse]:rounded-full [&.ui-sidebar-collapse]:bg-surface [&.ui-sidebar-collapse]:shadow-xs [.ui-sidebar[data-collapsed]_&]:static [.ui-sidebar[data-collapsed]_&]:self-center [.ui-sidebar[data-collapsed]_&]:mb-[8px]")}
      aria-label={collapsed ? "Zijbalk uitklappen" : peeking ? "Zijbalk vastzetten" : "Zijbalk inklappen"}
      aria-expanded={!collapsed}
      onClick={() => setCollapsed(peeking ? false : !collapsed)}
    >
      <Icon name={collapsed || peeking ? "chevronsRight" : "chevronsLeft"} size={collapsePlacement === "top" ? 15 : 17} />
      {collapsePlacement === "bottom" && <span className="[.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{peeking ? "Vastzetten" : "Inklappen"}</span>}
    </button>
  );

  return (
    <aside
      ref={ref}
      className={cn("ui-sidebar max-[860px]:[.ui-shell[data-mobile-mode='push']_&]:shadow-none max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:z-[0] max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:[transform:none] max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:shadow-none max-[860px]:[.ui-shell[data-mobile-mode='reveal']_&]:border-r-0 [.ui-shell[data-compact][data-mobile-mode='push']_&]:shadow-none [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:z-[0] [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:[transform:none] [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:shadow-none [.ui-shell[data-compact][data-mobile-mode='reveal']_&]:border-r-0 [--lui-rail-w:var(--sidebar-w)] w-[var(--lui-rail-w)] flex-none bg-surface border-r border-solid border-r-border flex flex-col gap-[4px] py-[16px] px-[12px] sticky top-0 h-[100vh] overflow-x-hidden overflow-y-auto [transition:width_.22s_var(--ease)] data-[collapsed]:[--lui-rail-w:76px] data-[variant=floating]:m-[12px_0_12px_12px] data-[variant=floating]:top-[12px] data-[variant=floating]:h-[calc(100vh_-_24px)] data-[variant=floating]:border data-[variant=floating]:border-solid data-[variant=floating]:border-border data-[variant=floating]:rounded-2xl data-[variant=floating]:shadow-lg data-[peek]:mr-[calc(76px_-_var(--lui-rail-w))] data-[peek]:z-[var(--z-drawer)] data-[peek]:shadow-xl data-[peek]:[transition:width_.22s_var(--ease),_margin_.22s_var(--ease)] [&[data-variant='floating'][data-peek]]:mr-[calc(76px_-_var(--lui-rail-w))] max-[860px]:[--lui-rail-w:var(--lui-shell-drawer,_min(82vw,_300px))] max-[860px]:fixed max-[860px]:top-0 max-[860px]:bottom-0 max-[860px]:left-0 max-[860px]:h-auto max-[860px]:z-[var(--z-drawer)] max-[860px]:[transform:translateX(-100%)] max-[860px]:invisible max-[860px]:[transition:transform_.26s_var(--ease),_visibility_0s_.26s] max-[860px]:shadow-xl max-[860px]:data-[collapsed]:[--lui-rail-w:var(--lui-shell-drawer,_min(82vw,_300px))] max-[860px]:data-[variant=floating]:m-0 max-[860px]:data-[variant=floating]:top-[12px] max-[860px]:data-[variant=floating]:bottom-[12px] max-[860px]:data-[variant=floating]:left-[12px] max-[860px]:data-[variant=floating]:h-auto max-[860px]:data-[variant=floating]:[transform:translateX(calc(-100%_-_24px))] [.ui-shell[data-compact]_&]:[--lui-rail-w:var(--lui-shell-drawer,_min(82vw,_300px))] [.ui-shell[data-compact]_&]:fixed [.ui-shell[data-compact]_&]:top-0 [.ui-shell[data-compact]_&]:bottom-0 [.ui-shell[data-compact]_&]:left-0 [.ui-shell[data-compact]_&]:h-auto [.ui-shell[data-compact]_&]:z-[var(--z-drawer)] [.ui-shell[data-compact]_&]:[transform:translateX(-100%)] [.ui-shell[data-compact]_&]:invisible [.ui-shell[data-compact]_&]:[transition:transform_.26s_var(--ease),_visibility_0s_.26s] [.ui-shell[data-compact]_&]:shadow-xl [.ui-shell[data-compact]_&]:data-[collapsed]:[--lui-rail-w:var(--lui-shell-drawer,_min(82vw,_300px))] [.ui-shell[data-compact]_&]:data-[variant=floating]:m-0 [.ui-shell[data-compact]_&]:data-[variant=floating]:top-[12px] [.ui-shell[data-compact]_&]:data-[variant=floating]:bottom-[12px] [.ui-shell[data-compact]_&]:data-[variant=floating]:left-[12px] [.ui-shell[data-compact]_&]:data-[variant=floating]:h-auto [.ui-shell[data-compact]_&]:data-[variant=floating]:[transform:translateX(calc(-100%_-_24px))] data-[tone=inverted]:bg-[color:var(--sidebar-ink)] data-[tone=inverted]:border-r-[color:var(--sidebar-ink-border)] data-[tone=inverted]:text-[color:var(--sidebar-ink-text)]", mobileOpen && "max-[860px]:[transform:none] max-[860px]:visible max-[860px]:[transition:transform_.26s_var(--ease)] max-[860px]:[&.ui-sidebar[data-variant='floating']]:[transform:none] [.ui-shell[data-compact]_&]:[transform:none] [.ui-shell[data-compact]_&]:visible [.ui-shell[data-compact]_&]:[transition:transform_.26s_var(--ease)] [.ui-shell[data-compact]_&]:[&.ui-sidebar[data-variant='floating']]:[transform:none]", className)}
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
        className="hidden max-[860px]:grid max-[860px]:place-items-center max-[860px]:absolute max-[860px]:top-[14px] max-[860px]:right-[12px] max-[860px]:z-[3] max-[860px]:w-[34px] max-[860px]:h-[34px] max-[860px]:border-0 max-[860px]:bg-transparent max-[860px]:text-text-3 max-[860px]:rounded-sm max-[860px]:cursor-pointer max-[860px]:hover:bg-surface-3 max-[860px]:hover:text-text [.ui-shell[data-compact]_&]:grid [.ui-shell[data-compact]_&]:place-items-center [.ui-shell[data-compact]_&]:absolute [.ui-shell[data-compact]_&]:top-[14px] [.ui-shell[data-compact]_&]:right-[12px] [.ui-shell[data-compact]_&]:z-[3] [.ui-shell[data-compact]_&]:w-[34px] [.ui-shell[data-compact]_&]:h-[34px] [.ui-shell[data-compact]_&]:border-0 [.ui-shell[data-compact]_&]:bg-transparent [.ui-shell[data-compact]_&]:text-text-3 [.ui-shell[data-compact]_&]:rounded-sm [.ui-shell[data-compact]_&]:cursor-pointer [.ui-shell[data-compact]_&]:hover:bg-surface-3 [.ui-shell[data-compact]_&]:hover:text-text [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)]"
        aria-label="Menu sluiten"
        onClick={() => setMobileOpen(false)}
      >
        <Icon name="x" size={18} />
      </button>
      {collapsePlacement === "top" && collapseButton}
      <SidebarContext.Provider value={context}>
        <div className="ui-sidebar-views relative flex-1 min-h-0 grid" data-panel={panel ? "" : undefined}>
          <div className="[grid-area:1_/_1] min-w-0 flex flex-col gap-[4px] [transition:transform_var(--dur-slow)_var(--ease),_opacity_var(--dur-slow)_var(--ease),_visibility_0s] [.ui-sidebar-views[data-panel]>&]:[transform:translateX(-30%)] [.ui-sidebar-views[data-panel]>&]:opacity-[0] [.ui-sidebar-views[data-panel]>&]:invisible [.ui-sidebar-views[data-panel]>&]:[transition-delay:0s,_0s,_var(--dur-slow)]" inert={panel ? true : undefined}>
            {children}
            {collapsePlacement === "bottom" && collapseButton}
          </div>
          <div className="[grid-area:1_/_1] min-w-0 flex flex-col gap-[4px] [transition:transform_var(--dur-slow)_var(--ease),_opacity_var(--dur-slow)_var(--ease),_visibility_0s] [transform:translateX(105%)] opacity-[0] invisible [transition-delay:0s,_0s,_var(--dur-slow)] [.ui-sidebar-views[data-panel]>&]:[transform:none] [.ui-sidebar-views[data-panel]>&]:opacity-[1] [.ui-sidebar-views[data-panel]>&]:visible [.ui-sidebar-views[data-panel]>&]:[transition-delay:0s]" inert={panel ? undefined : true}>
            {panel && (
              <>
                <div className="flex items-center gap-[10px] p-[4px_4px_12px]">
                  <button ref={backRef} type="button" className="flex-none grid place-items-center w-[34px] h-[34px] rounded-full border border-solid border-border bg-surface text-text-2 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={backLabel} onClick={closePanel}>
                    <Icon name="chevronLeft" size={17} />
                  </button>
                  <span className="flex flex-col min-w-0">
                    <span className="tracking-[-0.01em] text-text block text-[12px] font-[650] leading-[1.2]">{panel.title}</span>
                    {panel.subtitle && <span className="block text-[10.5px] text-[color:var(--sidebar-ink-dim)] leading-[1.2] overflow-hidden text-ellipsis whitespace-nowrap">{panel.subtitle}</span>}
                  </span>
                </div>
                <div className="flex flex-col gap-[4px] min-h-0">{panel.content}</div>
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
    <div ref={ref} className={cn("flex items-center gap-[11px] p-[4px_6px_12px] [.ui-sidebar:has(>.ui-sidebar-collapse-top)_&]:pr-[40px] [.ui-sidebar[data-collapsed]:has(>.ui-sidebar-collapse-top)_&]:pr-[6px]", className)} {...rest}>
      {logo && <span className="grid place-items-center w-[40px] h-[40px] flex-none rounded-md bg-accent text-accent-fg shadow-sm font-bold [&_svg]:w-[22px] [&_svg]:h-[22px]">{logo}</span>}
      <span className="flex flex-col min-w-0 [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">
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
      <div ref={ref} className={cn("[.ui-sidebar[data-collapsed]_&]:h-0 [.ui-sidebar[data-collapsed]_&]:pt-0 [.ui-sidebar[data-collapsed]_&]:pb-0 text-[11px] font-[650] tracking-[.08em] uppercase text-text-3 p-[14px_12px_6px] overflow-hidden max-[860px]:[.ui-sidebar[data-collapsed]_&]:h-auto max-[860px]:[.ui-sidebar[data-collapsed]_&]:p-[14px_12px_6px] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:h-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:p-[14px_12px_6px] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto", className)} {...rest}>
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
      className={cn("ui-sidebar-item relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)]", className)}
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
          {icon && <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent relative [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:content-[''] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:absolute [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:top-[-3px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:right-[-4px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:w-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:h-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:rounded-full [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:bg-accent [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:shadow-[0_0_0_2px_var(--surface)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">{icon}</span>}
          <span className="flex-1 min-w-0 overflow-hidden text-ellipsis [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{slot.inner}</span>
          {badge !== undefined && <span className="flex-none inline-grid place-items-center min-w-[20px] h-[20px] py-0 px-[6px] rounded-full text-[11px] font-bold bg-surface-3 text-text-2 [.ui-sidebar-item:hover_&]:bg-surface [.ui-sidebar-item[data-active]_&]:bg-accent-border [.ui-sidebar-item[data-active]_&]:text-accent-active [.ui-sidebar[data-tone='inverted']_&]:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{badge}</span>}
          {dot && badge === undefined && <span className="flex-none w-[7px] h-[7px] rounded-full bg-accent [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto" aria-hidden="true" />}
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
      className={cn("ui-sidebar-item relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)]", className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (checked === undefined) setOwn(!on);
        onCheckedChange?.(!on);
      }}
      {...rest}
    >
      {icon && <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent relative [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:content-[''] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:absolute [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:top-[-3px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:right-[-4px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:w-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:h-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:rounded-full [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:bg-accent [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:shadow-[0_0_0_2px_var(--surface)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">{icon}</span>}
      <span className="flex-1 min-w-0 overflow-hidden text-ellipsis [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{label}</span>
      <span className="ui-sidebar-switch-track flex-none relative w-[32px] h-[18px] rounded-full bg-surface-3 border border-solid border-border data-[on]:bg-accent data-[on]:border-accent [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto" data-on={on ? "" : undefined} aria-hidden="true">
        <span className="absolute top-[1px] left-[1px] w-[14px] h-[14px] rounded-full bg-surface shadow-xs [transition:transform_var(--dur)_var(--ease-pop)] [.ui-sidebar-switch-track[data-on]_&]:[transform:translateX(14px)]" />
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
          className={cn("ui-sidebar-item relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)]", className)}
          aria-label={label}
          onClick={() => {
            sidebar.setCollapsed(false);
            window.setTimeout(() => inputRef.current?.focus(), 240);
          }}
        >
          <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent relative [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:content-[''] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:absolute [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:top-[-3px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:right-[-4px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:w-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:h-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:rounded-full [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:bg-accent [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:shadow-[0_0_0_2px_var(--surface)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">
            <Icon name="search" />
          </span>
        </button>
      </Tooltip>
    );
  }

  return (
    <label className={cn("flex items-center gap-[8px] h-[38px] py-0 px-[10px] m-[2px_0_6px] border border-solid border-border rounded-md bg-surface-2 text-text-3 cursor-text focus-within:border-accent focus-within:shadow-ring [&_svg]:flex-none [&_input]:flex-1 [&_input]:min-w-0 [&_input]:border-0 [&_input]:outline-none [&_input]:bg-transparent [&_input]:text-text [&_input]:text-[13.5px] [&_input::-webkit-search-cancel-button]:hidden", className)}>
      <Icon name="search" size={16} />
      <input ref={setRefs} type="search" placeholder={placeholder} aria-label={label} {...rest} />
      {shortcut && <kbd className="flex-none py-[1px] px-[6px] border border-solid border-border rounded-xs bg-surface font-mono text-[10.5px] text-text-3">{shortcut}</kbd>}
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
    <button ref={ref} type="button" className={cn("ui-sidebar-user flex items-center gap-[10px] w-full p-[8px] mt-[4px] border-0 border-t border-solid border-t-border rounded-none bg-transparent text-text text-left cursor-pointer focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-md", className)} {...rest}>
      <span className="flex-none inline-flex">{avatar}</span>
      <span className="flex-1 min-w-0 flex flex-col [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">
        <span className="[.ui-sidebar-user:hover_&]:text-accent-active text-[13.5px] font-[650] overflow-hidden text-ellipsis">{name}</span>
        {detail && <span className="text-[12px] text-text-3 overflow-hidden text-ellipsis">{detail}</span>}
      </span>
      <span className="flex-none text-text-3 inline-flex [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto" aria-hidden="true">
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
      className={cn("ui-sidebar-group flex flex-col", className)}
      data-open={open && !alsFlyout ? "" : undefined}
      data-flyout={alsFlyout ? "" : undefined}
      {...rest}
    >
      <button
        ref={trigger}
        type="button"
        className="ui-sidebar-item ui-sidebar-group-trigger relative flex items-center gap-[12px] h-[44px] py-0 px-[12px] w-full border-0 bg-transparent rounded-md text-text-2 text-base font-[550] cursor-pointer text-left no-underline [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent-tint data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:content-[''] data-[active]:before:absolute data-[active]:before:left-[-12px] data-[active]:before:top-[9px] data-[active]:before:bottom-[9px] data-[active]:before:w-[3px] data-[active]:before:bg-accent data-[active]:before:rounded-[0_3px_3px_0] [.ui-sidebar[data-variant='floating']_&]:data-[active]:before:hidden [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)] data-[flyout-open]:bg-surface-3 data-[flyout-open]:text-text"
        aria-expanded={alsFlyout ? Boolean(fly) : open}
        aria-controls={alsFlyout ? (fly ? flyId : undefined) : panelId}
        aria-haspopup={alsFlyout ? "true" : undefined}
        data-flyout-open={fly ? "" : undefined}
        data-active={active ? "" : undefined}
        onClick={toggle}
      >
        {icon && <span className="inline-flex flex-none [&_svg]:w-[20px] [&_svg]:h-[20px] [.ui-sidebar-item[data-active]_&]:text-accent relative [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:content-[''] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:absolute [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:top-[-3px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:right-[-4px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:w-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:h-[8px] [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:rounded-full [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:bg-accent [.ui-sidebar[data-collapsed]_.ui-sidebar-item[data-marked]_&]:after:shadow-[0_0_0_2px_var(--surface)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)]">{icon}</span>}
        <span className="flex-1 min-w-0 overflow-hidden text-ellipsis [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{label}</span>
        {badge !== undefined && <span className="flex-none inline-grid place-items-center min-w-[20px] h-[20px] py-0 px-[6px] rounded-full text-[11px] font-bold bg-surface-3 text-text-2 [.ui-sidebar-item:hover_&]:bg-surface [.ui-sidebar-item[data-active]_&]:bg-accent-border [.ui-sidebar-item[data-active]_&]:text-accent-active [.ui-sidebar[data-tone='inverted']_&]:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:bg-[color:var(--sidebar-ink-active)] [.ui-sidebar[data-tone='inverted']_.ui-sidebar-item[data-active]_&]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto">{badge}</span>}
        <span className="inline-flex flex-none text-text-3 [.ui-sidebar-group[data-open]>.ui-sidebar-group-trigger_&]:[transform:rotate(180deg)] [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-dim)] [.ui-sidebar-group[data-flyout]_&]:[transform:rotate(-90deg)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto" aria-hidden="true">
          <Icon name="chevronDown" size={15} />
        </span>
      </button>
      <div id={panelId} className="ui-sidebar-group-panel grid grid-rows-[0fr] invisible [transition:grid-template-rows_var(--dur-slow)_var(--ease),_visibility_0s_var(--dur-slow)] [.ui-sidebar-group[data-open]>&]:grid-rows-[1fr] [.ui-sidebar-group[data-open]>&]:visible [.ui-sidebar-group[data-open]>&]:[transition:grid-template-rows_var(--dur-slow)_var(--ease)] [.ui-sidebar[data-collapsed]_&]:grid-rows-[0fr] [.ui-sidebar[data-collapsed]_&]:invisible" role="group" aria-hidden={!open || alsFlyout || undefined}>
        <div className="min-h-0 overflow-hidden flex flex-col gap-[2px] [.ui-sidebar-group[data-open]>.ui-sidebar-group-panel>&]:p-[2px_0_4px]">{!alsFlyout && children}</div>
      </div>
      {fly &&
        createPortal(
          <div
            ref={paneel}
            id={flyId}
            className="ui-sidebar-flyout fixed z-[var(--z-popover,_50)] min-w-[190px] max-w-[260px] p-[6px] flex flex-col gap-[2px] bg-surface border border-solid border-border rounded-lg shadow-lg [transform-origin:left_top] [animation:lui-sidebar-flyout-in_var(--dur)_var(--ease-out)] motion-reduce:[animation:none]"
            role="group"
            aria-labelledby={`${id}-flytitel`}
            style={{ top: fly.top, left: fly.left }}
            onClick={(e) => {
              // Een keuze maken sluit het paneel.
              if ((e.target as HTMLElement).closest("button, a")) setFly(null);
            }}
          >
            <p className="m-[2px_8px_4px] text-[11px] font-bold tracking-[.06em] uppercase text-text-3" id={`${id}-flytitel`}>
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
      className={cn("relative flex items-center w-full min-h-[38px] p-[0_12px_0_44px] border-0 bg-transparent rounded-md text-text-2 text-sm font-medium cursor-pointer text-left no-underline before:content-[''] before:absolute before:left-[20px] before:top-[50%] before:w-[5px] before:h-[5px] before:mt-[-2.5px] before:rounded-full before:bg-text-3 before:opacity-[.7] before:[transition:background_var(--dur-fast),_transform_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:text-accent-active data-[active]:font-semibold data-[active]:before:bg-accent data-[active]:before:opacity-[1] data-[active]:before:[transform:scale(1.3)] data-[tone]:before:opacity-[1] data-[tone=accent]:before:bg-accent data-[tone=green]:before:bg-green data-[tone=amber]:before:bg-amber data-[tone=red]:before:bg-red data-[tone=blue]:before:bg-blue data-[tone=violet]:before:bg-violet [.ui-sidebar[data-tone='inverted']_&]:text-[color:var(--sidebar-ink-text)] [.ui-sidebar[data-tone='inverted']_&]:before:bg-[color:var(--sidebar-ink-dim)] [.ui-sidebar[data-tone='inverted']_&]:hover:bg-[color:var(--sidebar-ink-hover)] [.ui-sidebar[data-tone='inverted']_&]:hover:text-[color:var(--sidebar-ink-strong)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:text-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-tone='inverted']_&]:data-[active]:before:bg-[color:var(--sidebar-ink-accent)] [.ui-sidebar[data-collapsed]_&]:opacity-[0] [.ui-sidebar[data-collapsed]_&]:pointer-events-none opacity-[1] [transition:opacity_.14s_var(--ease)] whitespace-nowrap max-[860px]:[.ui-sidebar[data-collapsed]_&]:opacity-[1] max-[860px]:[.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:opacity-[1] [.ui-shell[data-compact]_.ui-sidebar[data-collapsed]_&]:pointer-events-auto [.ui-sidebar-flyout_&]:opacity-[1] [.ui-sidebar-flyout_&]:pointer-events-auto", className)}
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
    return <div ref={ref} className={cn("mt-auto pt-[8px] flex flex-col gap-[4px] [.ui-sidebar[data-tone='inverted']_&]:border-t [.ui-sidebar[data-tone='inverted']_&]:border-solid [.ui-sidebar[data-tone='inverted']_&]:border-t-[color:var(--sidebar-ink-border)]", className)} {...rest} />;
  }
);
