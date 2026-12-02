"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";

export interface BottomNavProps extends React.HTMLAttributes<HTMLElement> {
  /** Toont de balk ook op grote schermen; standaard alleen onder 860px. */
  always?: boolean;
  /** Houdt ruimte vrij voor de homebalk van iOS (standaard aan). */
  safeArea?: boolean;
  /**
   * Hoe het actieve item eruit springt: "line" is het streepje erboven,
   * "bubble" tilt het icoon in een gekleurde bol boven de balk uit.
   */
  indicator?: "line" | "bubble" | "none";
}

/**
 * BottomNav — vaste navigatiebalk onderaan op mobiel.
 * Zet in je layout `padding-bottom` gelijk aan `var(--lui-bottomnav-h)`,
 * zodat de laatste inhoud niet onder de balk verdwijnt.
 */
export const BottomNav = React.forwardRef<HTMLElement, BottomNavProps>(function BottomNav(
  { always, safeArea = true, indicator = "line", className, children, ...rest },
  ref
) {
  return (
    <nav
      ref={ref}
      className={cn("ui-bottomnav [--lui-bottomnav-h:60px] fixed [inset-inline:0] bottom-0 z-[30] hidden items-stretch h-[var(--lui-bottomnav-h)] bg-[color:color-mix(in_srgb,_var(--surface)_92%,_transparent)] [backdrop-filter:blur(10px)] border-t border-solid border-t-border shadow-[0_-2px_12px_color-mix(in_srgb,_var(--text)_7%,_transparent)] data-[safe]:h-[calc(var(--lui-bottomnav-h)_+_env(safe-area-inset-bottom,_0px))] data-[safe]:[padding-bottom:env(safe-area-inset-bottom,_0px)] data-[always]:flex max-[860px]:flex", className)}
      data-always={always ? "" : undefined}
      data-safe={safeArea ? "" : undefined}
      data-indicator={indicator}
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
}

export const BottomNavItem = React.forwardRef<HTMLButtonElement, BottomNavItemProps>(function BottomNavItem(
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
      className={cn("ui-bottomnav-item relative flex-1 min-w-0 flex flex-col items-center justify-center gap-[3px] py-0 px-[4px] border-0 bg-transparent cursor-pointer text-text-3 no-underline [transition:color_var(--dur)_var(--ease)] hover:text-text-2 data-[active]:text-accent focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-[-3px] focus-visible:rounded-sm after:content-[''] after:absolute after:top-0 after:left-[50%] after:[translate:-50%_0] after:w-[26px] after:h-[2px] after:rounded-[0_0_var(--r-full)_var(--r-full)] after:bg-accent after:opacity-[0] after:[transition:opacity_var(--dur)_var(--ease)] data-[active]:after:opacity-[1] [.ui-bottomnav[data-indicator='bubble']_&]:[transition:transform_var(--dur)_var(--ease-out)] [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:[transform:translateY(-13px)] [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:text-accent-fg [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:before:hidden [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:after:hidden [.ui-bottomnav[data-indicator='none']_&]:data-[active]:before:hidden [.ui-bottomnav[data-indicator='none']_&]:data-[active]:after:hidden motion-reduce:[.ui-bottomnav[data-indicator='bubble']_&]:[transition:none]", className)}
      {...rest}
    >
      {slot.wrap(
        <>
      <span className="relative grid place-items-center [.ui-bottomnav[data-indicator='bubble']_&]:relative [.ui-bottomnav[data-indicator='bubble']_&]:z-[0]">
        <span className="absolute inset-[-9px] z-[-1] rounded-full bg-accent [transform:scale(0)] opacity-[0] [transition:transform_var(--dur)_var(--ease-out),_opacity_var(--dur-fast)] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:[transform:scale(1)] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:opacity-[1] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:shadow-[0_6px_16px_color-mix(in_oklab,_var(--accent)_45%,_transparent)] motion-reduce:[transition:none]" aria-hidden="true" />
        {icon}
        {badge !== undefined && badge !== false && (
          <span className={cn("absolute top-[-5px] left-[calc(50%_+_5px)] grid place-items-center min-w-[16px] h-[16px] py-0 px-[4px] rounded-full bg-red text-[color:#fff] text-[9.5px] font-[800] leading-[1]", badge === true && "min-w-[8px] h-[8px] p-0 top-[-1px]")}>
            {badge === true ? null : badge}
          </span>
        )}
      </span>
      <span className="text-[10px] font-bold tracking-[.01em] max-w-full overflow-hidden text-ellipsis whitespace-nowrap [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:text-accent [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:[transform:translateY(2px)]">{slot.inner}</span>
        </>
      )}
    </Comp>
  );
});
