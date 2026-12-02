"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Slot, slotChildren } from "../lib/slot";
import { useControllableState, useEscapeKey, useOutsideClick } from "../lib/hooks";

interface NavContext {
  open: string | null;
  setOpen: (value: string | null) => void;
  hoverIntent: boolean;
}

const NavigationMenuContext = React.createContext<NavContext | null>(null);

export interface NavigationMenuProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  /** Welk item openstaat (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Panelen openen bij hover; standaard aan op een muis. */
  openOnHover?: boolean;
  /** Vult de volle breedte en zet de items uit elkaar. */
  block?: boolean;
  /**
   * Meeschuivende pil achter het item waar je op staat. "hover" volgt de muis
   * en valt terug op het actieve item; "active" blijft op het actieve item.
   */
  indicator?: "none" | "hover" | "active";
}

export interface NavigationMenuItemProps extends Omit<React.HTMLAttributes<HTMLLIElement>, "title"> {
  /** Unieke sleutel; nodig zodra er een paneel onder hangt. */
  value?: string;
  /** Tekst op de knop of link. */
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** Zonder kinderen wordt het een gewone link. */
  href?: string;
  active?: boolean;
  /** Breed paneel over de hele balk in plaats van een smal menu. */
  mega?: boolean;
}

export interface NavigationMenuLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Rendert jouw eigen element, bv. next/link. */
  asChild?: boolean;
}

export interface NavigationMenuSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode;
}

/**
 * NavigationMenu — horizontale hoofdnavigatie met uitklappende panelen. Hover
 * opent, Escape en een klik ernaast sluiten, en de pijltjes lopen door de balk.
 */
export const NavigationMenu = React.forwardRef<HTMLElement, NavigationMenuProps>(
  function NavigationMenu(
    {
      value,
      defaultValue = null,
      onValueChange,
      openOnHover = true,
      block,
      indicator = "none",
      className,
      children,
      ...rest
    },
    ref
  ) {
    const [open, setOpen] = useControllableState<string | null>({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    const host = React.useRef<HTMLElement | null>(null);
    const [pil, setPil] = React.useState<{ left: number; width: number } | null>(null);

    useOutsideClick([host], () => setOpen(null), open !== null);
    useEscapeKey(() => setOpen(null), open !== null);

    /* De pil meet het doel-element op en schuift ernaartoe. Bij hover volgt hij
       de muis; laat je los, dan gaat hij terug naar het actieve item. */
    const meet = React.useCallback((doel: HTMLElement | null) => {
      const lijst = host.current?.querySelector(".ui-navmenu-list");
      if (!doel || !lijst) return setPil(null);
      const a = doel.getBoundingClientRect();
      const b = lijst.getBoundingClientRect();
      setPil({ left: a.left - b.left, width: a.width });
    }, []);

    const naarActief = React.useCallback(() => {
      if (indicator === "none") return;
      meet(host.current?.querySelector<HTMLElement>("[data-nav-trigger][data-active]") ?? null);
    }, [indicator, meet]);

    React.useEffect(() => {
      if (indicator === "none") return;
      naarActief();
      window.addEventListener("resize", naarActief);
      return () => window.removeEventListener("resize", naarActief);
    }, [indicator, naarActief, children]);

    const context = React.useMemo<NavContext>(
      () => ({ open, setOpen, hoverIntent: openOnHover }),
      [open, setOpen, openOnHover]
    );

    const opToets = (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const knoppen = Array.from(
        host.current?.querySelectorAll<HTMLElement>("[data-nav-trigger]") ?? []
      );
      const index = knoppen.indexOf(document.activeElement as HTMLElement);
      if (index === -1) return;
      event.preventDefault();
      const volgende = knoppen[(index + (event.key === "ArrowRight" ? 1 : -1) + knoppen.length) % knoppen.length];
      volgende?.focus();
    };

    return (
      <NavigationMenuContext.Provider value={context}>
        <nav
          ref={(node) => {
            host.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
          }}
          className={cn("ui-navmenu relative", block && "ui-navmenu-block", className)}
          data-indicator={indicator === "none" ? undefined : indicator}
          onKeyDown={opToets}
          onPointerOver={
            indicator === "hover"
              ? (event) => meet((event.target as HTMLElement).closest("[data-nav-trigger]"))
              : undefined
          }
          onPointerLeave={indicator === "hover" ? naarActief : undefined}
          onFocus={
            indicator === "hover"
              ? (event) => meet((event.target as HTMLElement).closest("[data-nav-trigger]"))
              : undefined
          }
          {...rest}
        >
          <ul className="ui-navmenu-list flex items-center gap-[2px] m-0 p-0 list-none [.ui-navmenu-block_&]:w-full max-[720px]:flex-wrap [.ui-navmenu[data-indicator]_&]:relative">
            {indicator !== "none" && pil && (
              <li
                className="absolute [inset-block:0] start-0 z-[0] list-none pointer-events-none rounded-sm bg-[color:color-mix(in_oklab,_var(--accent)_13%,_transparent)] [transition:transform_var(--dur)_var(--ease-out),_width_var(--dur)_var(--ease-out)] motion-reduce:[transition:none]"
                style={{ transform: `translateX(${pil.left}px)`, width: pil.width }}
                aria-hidden="true"
              />
            )}
            {children}
          </ul>
        </nav>
      </NavigationMenuContext.Provider>
    );
  }
);

/** Eén item in de balk; met kinderen krijgt het een uitklappaneel. */
export const NavigationMenuItem = React.forwardRef<HTMLLIElement, NavigationMenuItemProps>(
  function NavigationMenuItem(
    { value, label, icon, href, active, mega, className, children, ...rest },
    ref
  ) {
    const context = React.useContext(NavigationMenuContext);
    if (!context) throw new Error("NavigationMenuItem moet binnen <NavigationMenu> staan.");

    const auto = React.useId();
    const sleutel = value ?? auto;
    const heeftPaneel = React.Children.count(children) > 0;
    const open = context.open === sleutel;

    const sluitTimer = React.useRef<number | undefined>(undefined);
    const plan = (naar: string | null) => {
      window.clearTimeout(sluitTimer.current);
      sluitTimer.current = window.setTimeout(() => context.setOpen(naar), naar === null ? 140 : 0);
    };
    React.useEffect(() => () => window.clearTimeout(sluitTimer.current), []);

    return (
      <li
        ref={ref}
        className={cn("relative [.ui-navmenu[data-indicator]_&]:z-[1]", className)}
        onMouseEnter={() => heeftPaneel && context.hoverIntent && plan(sleutel)}
        onMouseLeave={() => heeftPaneel && context.hoverIntent && plan(null)}
        {...rest}
      >
        {heeftPaneel ? (
          <button
            type="button"
            data-nav-trigger=""
            data-open={open ? "" : undefined}
            data-active={active ? "" : undefined}
            aria-expanded={open}
            className="ui-navmenu-trigger inline-flex items-center gap-[7px] h-[calc(38px_*_var(--density))] py-0 px-[12px] border-0 rounded-sm bg-transparent text-base font-[550] text-text-2 no-underline cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[open]:bg-surface-3 data-[open]:text-text data-[active]:text-accent [.ui-navmenu[data-indicator]_&]:hover:bg-transparent"
            onClick={() => context.setOpen(open ? null : sleutel)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && !open) {
                event.preventDefault();
                context.setOpen(sleutel);
              }
            }}
          >
            {icon}
            {label}
            <Icon name="chevronDown" size={14} className="[transition:transform_var(--dur)_var(--ease)] [.ui-navmenu-trigger[data-open]_&]:[transform:rotate(180deg)]" />
          </button>
        ) : (
          <a
            href={href}
            data-nav-trigger=""
            data-active={active ? "" : undefined}
            className="ui-navmenu-trigger inline-flex items-center gap-[7px] h-[calc(38px_*_var(--density))] py-0 px-[12px] border-0 rounded-sm bg-transparent text-base font-[550] text-text-2 no-underline cursor-pointer whitespace-nowrap [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[open]:bg-surface-3 data-[open]:text-text data-[active]:text-accent [.ui-navmenu[data-indicator]_&]:hover:bg-transparent"
          >
            {icon}
            {label}
          </a>
        )}

        {heeftPaneel && open && (
          <div className={cn("absolute start-0 top-[calc(100%_+_6px)] z-[var(--z-popover)] min-w-[260px] p-[10px] border border-solid border-border rounded-lg bg-surface shadow-lg [animation:lui-menu-in_var(--dur)_var(--ease-out)_both] max-[720px]:static max-[720px]:min-w-0 max-[720px]:w-full max-[720px]:shadow-none max-[720px]:mt-[4px]", mega && "grid gap-[18px] grid-cols-[repeat(auto-fit,_minmax(210px,_1fr))] min-w-[min(680px,_88vw)] p-[18px] max-[720px]:static max-[720px]:min-w-0 max-[720px]:w-full max-[720px]:shadow-none max-[720px]:mt-[4px]")} role="group">
            {children}
          </div>
        )}
      </li>
    );
  }
);

/** Kolom met een kopje in een megapaneel. */
export const NavigationMenuSection = React.forwardRef<HTMLDivElement, NavigationMenuSectionProps>(
  function NavigationMenuSection({ label, className, children, ...rest }, ref) {
    return (
      <div ref={ref} className={cn("grid gap-[2px] [align-content:start]", className)} {...rest}>
        {label && <div className="py-[4px] px-[10px] text-[11px] font-[650] tracking-[.08em] uppercase text-text-3">{label}</div>}
        {children}
      </div>
    );
  }
);

/** Link in een paneel, met titel en toelichting. */
export const NavigationMenuLink = React.forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink({ title, description, icon, asChild, className, children, ...rest }, ref) {
    const Comp = (asChild ? Slot : "a") as React.ElementType;
    // Titel en omschrijving komen uit props; met asChild gaan ze in het meegegeven element.
    const slot = slotChildren(asChild, children);
    return (
      <Comp ref={ref} className={cn("flex items-start gap-[10px] py-[9px] px-[10px] rounded-sm text-text no-underline [transition:background_var(--dur-fast)_var(--ease)] hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-ring", className)} {...rest}>
        {slot.wrap(
          <>
            {icon && <span className="grid place-items-center w-[30px] h-[30px] flex-none rounded-sm bg-accent-tint text-accent">{icon}</span>}
            <span>
              <span className="block text-base font-semibold">{title}</span>
              {description && <span className="block mt-[2px] text-sm text-text-3 leading-[1.45]">{description}</span>}
            </span>
          </>
        )}
      </Comp>
    );
  }
);
