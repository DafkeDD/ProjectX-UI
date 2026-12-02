"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";

interface TabBarContextValue {
  value: string;
  kies: (value: string) => void;
}
const TabBarContext = React.createContext<TabBarContextValue | null>(null);

export interface FloatingTabBarProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Ronde knop rechts naast de tabs, bv. een plus. */
  action?: React.ReactNode;
  "aria-label"?: string;
}

/**
 * FloatingTabBar — zwevende pil onderaan met tekstlinks en een ronde actieknop.
 * Pijltjes links/rechts lopen door de items.
 */
export const FloatingTabBar = React.forwardRef<HTMLElement, FloatingTabBarProps>(function FloatingTabBar(
  { value, defaultValue = "", onValueChange, action, className, children, "aria-label": label = "Secties", ...rest },
  ref
) {
  const [huidig, setHuidig] = useControllableState<string>({ value, defaultValue, onChange: onValueChange });

  return (
    <TabBarContext.Provider value={{ value: huidig, kies: setHuidig }}>
      <nav ref={ref} aria-label={label} className={cn("lui-ftb", className)} {...rest}>
        <div
          className="lui-ftb-items"
          onKeyDown={(event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            const knoppen = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-lui-ftb-item]")];
            const i = knoppen.indexOf(document.activeElement as HTMLButtonElement);
            if (i === -1) return;
            event.preventDefault();
            const volgende = knoppen[(i + (event.key === "ArrowRight" ? 1 : -1) + knoppen.length) % knoppen.length];
            volgende.focus();
          }}
        >
          {children}
        </div>
        {action && <span className="lui-ftb-action">{action}</span>}
      </nav>
    </TabBarContext.Provider>
  );
});

export interface FloatingTabBarItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string;
  /** Klein rood bolletje: er is iets nieuws. */
  dot?: boolean;
}

export const FloatingTabBarItem = React.forwardRef<HTMLButtonElement, FloatingTabBarItemProps>(function FloatingTabBarItem(
  { value, dot, className, children, onClick, ...rest },
  ref
) {
  const context = React.useContext(TabBarContext);
  if (!context) throw new Error("<FloatingTabBarItem> moet binnen <FloatingTabBar> staan.");
  const actief = context.value === value;

  return (
    <button
      ref={ref}
      type="button"
      data-lui-ftb-item=""
      data-active={actief ? "" : undefined}
      aria-current={actief ? "page" : undefined}
      className={cn("lui-ftb-item", className)}
      onClick={(event) => {
        onClick?.(event);
        context.kies(value);
      }}
      {...rest}
    >
      {children}
      {dot && <span className="lui-ftb-dot" aria-hidden="true" />}
    </button>
  );
});
