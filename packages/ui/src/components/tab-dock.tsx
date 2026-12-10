"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";

interface TabDockContextValue {
  value: string;
  kies: (value: string) => void;
}
const TabDockContext = React.createContext<TabDockContextValue | null>(null);

export type TabDockVariant = "pill" | "lift" | "notch" | "spotlight" | "plain" | "expand";

export interface TabDockProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Hoe het actieve item eruit springt:
   * "pill" — een pil schuift mee naar het actieve item;
   * "lift" — het icoon stuitert in een bol boven de balk uit;
   * "notch" — de rand bolt op boven het actieve item;
   * "spotlight" — een lichtbundel valt van de bovenrand op het item;
   * "plain" — alleen de kleur verandert;
   * "expand" — alleen iconen; het actieve item klapt open tot een gekleurde pil met label.
   */
  variant?: TabDockVariant;
  "aria-label"?: string;
}

/**
 * TabDock — zwevende onderbalk met icoon + label per bestemming. De aanduiding schuift
 * mee naar het actieve item. Zet een TabDockAction in het midden voor een opgetilde hoofdknop.
 */
export const TabDock = React.forwardRef<HTMLElement, TabDockProps>(function TabDock(
  { value, defaultValue = "", onValueChange, variant = "pill", className, children, style, "aria-label": label = "Navigatie", ...rest },
  ref
) {
  const [huidig, setHuidig] = useControllableState<string>({ value, defaultValue, onChange: onValueChange });
  const lijst = React.useRef<HTMLDivElement>(null);
  const [plek, setPlek] = React.useState<{ x: number; w: number; c: string } | null>(null);

  // Meet waar het actieve item staat; de aanduiding schuift daarheen.
  React.useLayoutEffect(() => {
    const el = lijst.current;
    if (!el) return;
    const meet = () => {
      const actief = el.querySelector<HTMLElement>("[data-lui-tabdock-item][data-active]");
      setPlek(actief ? { x: actief.offsetLeft, w: actief.offsetWidth, c: actief.style.getPropertyValue("--lui-tabdock-c") } : null);
    };
    meet();
    if (typeof ResizeObserver === "undefined") return;
    const kijker = new ResizeObserver(meet);
    kijker.observe(el);
    return () => kijker.disconnect();
  }, [huidig, children]);

  return (
    <TabDockContext.Provider value={{ value: huidig, kies: setHuidig }}>
      <nav
        ref={ref}
        aria-label={label}
        className={cn("lui-tabdock", className)}
        data-variant={variant}
        style={{
          ...style,
          ...(plek ? { ["--lui-tabdock-x" as string]: `${plek.x}px`, ["--lui-tabdock-w" as string]: `${plek.w}px` } : {}),
          ...(plek?.c ? { ["--lui-tabdock-ac" as string]: plek.c } : {}),
        }}
        {...rest}
      >
        <div
          ref={lijst}
          className="lui-tabdock-items"
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            const knoppen = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-lui-tabdock-item]")];
            const i = knoppen.indexOf(document.activeElement as HTMLButtonElement);
            if (i === -1) return;
            event.preventDefault();
            knoppen[(i + (event.key === "ArrowRight" ? 1 : -1) + knoppen.length) % knoppen.length].focus();
          }}
        >
          {plek && variant !== "plain" && variant !== "lift" && variant !== "expand" && (
            <span className="lui-tabdock-indicator" aria-hidden="true" />
          )}
          {children}
        </div>
      </nav>
    </TabDockContext.Provider>
  );
});

export interface TabDockItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  icon: React.ReactNode;
  /** Telling of stip op het icoon; `true` toont een stip. */
  badge?: React.ReactNode | true;
  /** Eigen kleur voor dit item als het actief is, bv. "var(--blue)". Standaard de accentkleur. */
  color?: string;
}

export const TabDockItem = React.forwardRef<HTMLButtonElement, TabDockItemProps>(function TabDockItem(
  { value, icon, badge, color, className, children, onClick, style, ...rest },
  ref
) {
  const context = React.useContext(TabDockContext);
  if (!context) throw new Error("<TabDockItem> moet binnen <TabDock> staan.");
  const actief = context.value === value;

  return (
    <button
      ref={ref}
      type="button"
      data-lui-tabdock-item=""
      data-active={actief ? "" : undefined}
      aria-current={actief ? "page" : undefined}
      className={cn("lui-tabdock-item", className)}
      style={color ? { ...style, ["--lui-tabdock-c" as string]: color } : style}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.kies(value);
      }}
      {...rest}
    >
      <span className="lui-tabdock-icon">
        {icon}
        {badge !== undefined && badge !== false && (
          <span className={cn("lui-tabdock-badge", badge === true && "lui-tabdock-dot")}>{badge === true ? null : badge}</span>
        )}
      </span>
      <span className="lui-tabdock-label">{children}</span>
    </button>
  );
});

export interface TabDockActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Naam voor schermlezers, bv. "Nieuw bericht". */
  label: string;
}

/** TabDockAction — ronde hoofdknop die boven het midden van de balk uitsteekt. */
export const TabDockAction = React.forwardRef<HTMLButtonElement, TabDockActionProps>(function TabDockAction(
  { label, className, children, ...rest },
  ref
) {
  return (
    <span className="lui-tabdock-action-slot">
      <button ref={ref} type="button" aria-label={label} className={cn("lui-tabdock-action", className)} {...rest}>
        {children}
      </button>
    </span>
  );
});
