"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Slot, slotChildren } from "../lib/slot";

export interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
  /** Toont de balk ook op grote schermen; standaard alleen onder 860px. */
  always?: boolean;
  /** Houdt ruimte vrij voor de homebalk van iOS (standaard aan). */
  safeArea?: boolean;
  /**
   * Hoe het actieve item eruit springt: "line" is het streepje erboven,
   * "bubble" tilt het icoon in een gekleurde bol boven de balk uit, "dot" zet een stipje
   * onder het label, "underline" een streep onder het label, "tile" een getint vlak achter
   * het item, "expand" rekt het actieve item uit tot een pil met label (de rest toont alleen
   * iconen) en "solid" kleurt de hele balk in de accentkleur met een witte pil.
   */
  indicator?: "line" | "bubble" | "dot" | "underline" | "tile" | "expand" | "solid" | "none";
  /** Zwevende balk met afgeronde hoeken in plaats van vast tegen de onderrand. */
  floating?: boolean;
}

/**
 * BottomNav — vaste navigatiebalk onderaan op mobiel.
 * Zet in je layout `padding-bottom` gelijk aan `var(--lui-bottomnav-h)`,
 * zodat de laatste inhoud niet onder de balk verdwijnt.
 */
export const BottomNav = React.forwardRef<HTMLElement, BottomNavProps>(function BottomNav(
  { always, safeArea = true, indicator = "line", floating, className, children, ...rest },
  ref
) {
  return (
    <nav
      ref={ref}
      className={cn("lui-bottomnav", className)}
      data-always={always ? "" : undefined}
      data-safe={safeArea ? "" : undefined}
      data-indicator={indicator}
      data-floating={floating ? "" : undefined}
      {...rest}
    >
      {children}
    </nav>
  );
});

export interface BottomNavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  active?: boolean;
  /** Telling of stip rechtsboven het icoon. `true` toont een stip. */
  badge?: React.ReactNode | true;
  asChild?: boolean;
  /** Ronde actieknop in het midden die boven de balk uitsteekt (bv. "Nieuw"). */
  fab?: boolean;
}

export const BottomNavItem = React.forwardRef<HTMLButtonElement, BottomNavItemProps>(function BottomNavItem(
  { icon, active, badge, asChild, fab, className, children, ...rest },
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
      data-fab={fab ? "" : undefined}
      className={cn("lui-bottomnav-item", className)}
      {...rest}
    >
      {slot.wrap(
        <>
      <span className="lui-bottomnav-icon">
        <span className="lui-bottomnav-bubble" aria-hidden="true" />
        {icon}
        {badge !== undefined && badge !== false && (
          <span className={cn("lui-bottomnav-badge", badge === true && "lui-bottomnav-dot")}>
            {badge === true ? null : badge}
          </span>
        )}
      </span>
      <span className="lui-bottomnav-label">{slot.inner}</span>
        </>
      )}
    </Comp>
  );
});
