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
      className={cn("ui-bottomnav [--lui-bottomnav-h:60px] fixed [inset-inline:0] bottom-0 z-[30] hidden items-stretch h-[var(--lui-bottomnav-h)] bg-[color:color-mix(in_srgb,_var(--surface)_92%,_transparent)] [backdrop-filter:blur(10px)] border-t border-solid border-t-border shadow-[0_-2px_12px_color-mix(in_srgb,_var(--text)_7%,_transparent)] data-[safe]:h-[calc(var(--lui-bottomnav-h)_+_env(safe-area-inset-bottom,_0px))] data-[safe]:[padding-bottom:env(safe-area-inset-bottom,_0px)] data-[always]:flex max-[860px]:flex data-[floating]:[inset-inline:12px] data-[floating]:bottom-[12px] data-[floating]:border data-[floating]:border-solid data-[floating]:border-border data-[floating]:rounded-[var(--r-2xl,_22px)] data-[floating]:bg-surface data-[floating]:[backdrop-filter:none] data-[floating]:shadow-md data-[floating]:px-[6px] [&[data-floating][data-safe]]:bottom-[calc(12px_+_env(safe-area-inset-bottom,_0px))] [&[data-floating][data-safe]]:h-[var(--lui-bottomnav-h)] [&[data-floating][data-safe]]:pb-0 data-[indicator=solid]:bg-accent data-[indicator=solid]:border-accent data-[indicator=solid]:[backdrop-filter:none]", className)}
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
      className={cn("ui-bottomnav-item relative flex-1 min-w-0 flex flex-col items-center justify-center gap-[3px] py-0 px-[4px] border-0 bg-transparent cursor-pointer text-text-3 no-underline [transition:color_var(--dur)_var(--ease)] hover:text-text-2 data-[active]:text-accent focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-[-3px] focus-visible:rounded-sm after:content-[''] after:absolute after:top-0 after:left-[50%] after:[translate:-50%_0] after:w-[26px] after:h-[2px] after:rounded-[0_0_var(--r-full)_var(--r-full)] after:bg-accent after:opacity-[0] after:[transition:opacity_var(--dur)_var(--ease)] data-[active]:after:opacity-[1] [.ui-bottomnav[data-indicator='bubble']_&]:[transition:transform_var(--dur)_var(--ease-out)] [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:[transform:translateY(-13px)] [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:text-accent-fg [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:before:hidden [.ui-bottomnav[data-indicator='bubble']_&]:data-[active]:after:hidden [.ui-bottomnav[data-indicator='none']_&]:data-[active]:before:hidden [.ui-bottomnav[data-indicator='none']_&]:data-[active]:after:hidden [.ui-bottomnav:is([data-indicator='dot'],_[data-indicator='underline'],_[data-indicator='tile'],_[data-indicator='expand'],_[data-indicator='solid'])_&]:after:hidden [.ui-bottomnav[data-indicator='tile']_&]:my-[6px] [.ui-bottomnav[data-indicator='tile']_&]:mx-[2px] [.ui-bottomnav[data-indicator='tile']_&]:rounded-lg [.ui-bottomnav[data-indicator='tile']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-bottomnav[data-indicator='tile']_&]:data-[active]:bg-accent-tint [.ui-bottomnav[data-indicator='tile']_&]:data-[active]:text-accent-active [.ui-bottomnav[data-indicator='expand']_&]:[flex:0_1_auto] [.ui-bottomnav[data-indicator='expand']_&]:flex-row [.ui-bottomnav[data-indicator='expand']_&]:gap-[6px] [.ui-bottomnav[data-indicator='expand']_&]:my-[8px] [.ui-bottomnav[data-indicator='expand']_&]:mx-auto [.ui-bottomnav[data-indicator='expand']_&]:py-0 [.ui-bottomnav[data-indicator='expand']_&]:px-[12px] [.ui-bottomnav[data-indicator='expand']_&]:rounded-full [.ui-bottomnav[data-indicator='expand']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-bottomnav[data-indicator='expand']_&]:data-[active]:bg-accent-tint [.ui-bottomnav[data-indicator='expand']_&]:data-[active]:text-accent-active [.ui-bottomnav[data-indicator='solid']_&]:text-[color:color-mix(in_srgb,_var(--accent-fg)_75%,_transparent)] [.ui-bottomnav[data-indicator='solid']_&]:my-[7px] [.ui-bottomnav[data-indicator='solid']_&]:mx-[2px] [.ui-bottomnav[data-indicator='solid']_&]:rounded-lg [.ui-bottomnav[data-indicator='solid']_&]:[transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-bottomnav[data-indicator='solid']_&]:hover:text-accent-fg [.ui-bottomnav[data-indicator='solid']_&]:data-[active]:bg-accent-fg [.ui-bottomnav[data-indicator='solid']_&]:data-[active]:text-accent data-[fab]:text-accent-fg data-[fab]:after:hidden [.ui-bottomnav[data-indicator='expand']_&]:data-[fab]:bg-transparent motion-reduce:[transition:none]!", className)}
      {...rest}
    >
      {slot.wrap(
        <>
      <span className="relative grid place-items-center [.ui-bottomnav[data-indicator='bubble']_&]:relative [.ui-bottomnav[data-indicator='bubble']_&]:z-[0] [.ui-bottomnav-item[data-fab]_&]:w-[46px] [.ui-bottomnav-item[data-fab]_&]:h-[46px] [.ui-bottomnav-item[data-fab]_&]:mt-[-22px] [.ui-bottomnav-item[data-fab]_&]:rounded-full [.ui-bottomnav-item[data-fab]_&]:bg-accent [.ui-bottomnav-item[data-fab]_&]:text-accent-fg [.ui-bottomnav-item[data-fab]_&]:border-[4px] [.ui-bottomnav-item[data-fab]_&]:border-solid [.ui-bottomnav-item[data-fab]_&]:border-surface [.ui-bottomnav-item[data-fab]_&]:[box-sizing:content-box] [.ui-bottomnav-item[data-fab]_&]:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-bottomnav-item[data-fab]:hover_&]:[transform:scale(1.06)] [.ui-bottomnav-item[data-fab]:active_&]:[transform:scale(.94)] [.ui-bottomnav[data-indicator='solid']_.ui-bottomnav-item[data-fab]_&]:bg-accent-fg [.ui-bottomnav[data-indicator='solid']_.ui-bottomnav-item[data-fab]_&]:text-accent [.ui-bottomnav[data-indicator='solid']_.ui-bottomnav-item[data-fab]_&]:border-accent motion-reduce:[.ui-bottomnav-item[data-fab]_&]:[transition:none]!">
        <span className="absolute inset-[-9px] z-[-1] rounded-full bg-accent [transform:scale(0)] opacity-[0] [transition:transform_var(--dur)_var(--ease-out),_opacity_var(--dur-fast)] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:[transform:scale(1)] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:opacity-[1] [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:shadow-[0_6px_16px_color-mix(in_oklab,_var(--accent)_45%,_transparent)] motion-reduce:[transition:none]!" aria-hidden="true" />
        {icon}
        {badge !== undefined && badge !== false && (
          <span className={cn("absolute top-[-5px] left-[calc(50%_+_5px)] grid place-items-center min-w-[16px] h-[16px] py-0 px-[4px] rounded-full bg-red text-[color:#fff] text-[9.5px] font-[800] leading-[1]", badge === true && "min-w-[8px] h-[8px] p-0 top-[-1px]")}>
            {badge === true ? null : badge}
          </span>
        )}
      </span>
      <span className="text-[10px] font-bold tracking-[.01em] max-w-full overflow-hidden text-ellipsis whitespace-nowrap [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:text-accent [.ui-bottomnav[data-indicator='bubble']_.ui-bottomnav-item[data-active]_&]:[transform:translateY(2px)] [.ui-bottomnav[data-indicator='dot']_&]:after:content-[''] [.ui-bottomnav[data-indicator='dot']_&]:after:block [.ui-bottomnav[data-indicator='dot']_&]:after:w-[4px] [.ui-bottomnav[data-indicator='dot']_&]:after:h-[4px] [.ui-bottomnav[data-indicator='dot']_&]:after:m-[3px_auto_0] [.ui-bottomnav[data-indicator='dot']_&]:after:rounded-[99px] [.ui-bottomnav[data-indicator='dot']_&]:after:bg-accent [.ui-bottomnav[data-indicator='dot']_&]:after:[transform:scale(0)] [.ui-bottomnav[data-indicator='dot']_&]:after:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-bottomnav[data-indicator='dot']_.ui-bottomnav-item[data-active]_&]:after:[transform:scale(1)] [.ui-bottomnav[data-indicator='underline']_&]:relative [.ui-bottomnav[data-indicator='underline']_&]:pb-[4px] [.ui-bottomnav[data-indicator='underline']_&]:after:content-[''] [.ui-bottomnav[data-indicator='underline']_&]:after:absolute [.ui-bottomnav[data-indicator='underline']_&]:after:left-[15%] [.ui-bottomnav[data-indicator='underline']_&]:after:right-[15%] [.ui-bottomnav[data-indicator='underline']_&]:after:bottom-0 [.ui-bottomnav[data-indicator='underline']_&]:after:h-[2px] [.ui-bottomnav[data-indicator='underline']_&]:after:rounded-[99px] [.ui-bottomnav[data-indicator='underline']_&]:after:bg-accent [.ui-bottomnav[data-indicator='underline']_&]:after:[transform:scaleX(0)] [.ui-bottomnav[data-indicator='underline']_&]:after:[transition:transform_var(--dur)_var(--ease-pop)] [.ui-bottomnav[data-indicator='underline']_.ui-bottomnav-item[data-active]_&]:after:[transform:scaleX(1)] [.ui-bottomnav[data-indicator='expand']_&]:max-w-0 [.ui-bottomnav[data-indicator='expand']_&]:opacity-[0] [.ui-bottomnav[data-indicator='expand']_&]:text-[12px] [.ui-bottomnav[data-indicator='expand']_&]:[transition:max-width_.35s_var(--ease-pop),_opacity_var(--dur)_var(--ease)] [.ui-bottomnav[data-indicator='expand']_.ui-bottomnav-item[data-active]_&]:max-w-[120px] [.ui-bottomnav[data-indicator='expand']_.ui-bottomnav-item[data-active]_&]:opacity-[1] [.ui-bottomnav-item[data-fab]_&]:text-text-2 [.ui-bottomnav[data-indicator='solid']_.ui-bottomnav-item[data-fab]_&]:text-accent-fg motion-reduce:[transition:none]! motion-reduce:after:[transition:none]!">{slot.inner}</span>
        </>
      )}
    </Comp>
  );
});
