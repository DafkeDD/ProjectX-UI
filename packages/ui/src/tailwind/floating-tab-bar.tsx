"use client";
import * as React from "react";
import { cn } from "./tw";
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
      <nav ref={ref} aria-label={label} className={cn("inline-flex items-center gap-[10px] p-[6px_6px_6px_10px] rounded-full bg-[color:color-mix(in_srgb,_var(--surface)_62%,_transparent)] border border-solid border-[color:color-mix(in_srgb,_var(--text)_10%,_transparent)] shadow-lg [backdrop-filter:blur(18px)_saturate(150%)]", className)} {...rest}>
        <div
          className="flex items-center gap-[2px]"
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
        {action && <span className="inline-flex flex-none">{action}</span>}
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
      className={cn("relative inline-flex items-center gap-[6px] h-[calc(38px_*_var(--density))] py-0 px-[16px] border-0 rounded-full bg-transparent text-base font-[550] text-text-3 cursor-pointer whitespace-nowrap [transition:color_var(--dur-fast)_var(--ease),_background_var(--dur-fast)_var(--ease)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:text-text data-[active]:font-[650] data-[active]:bg-[color:color-mix(in_srgb,_var(--text)_7%,_transparent)] max-[560px]:py-0 max-[560px]:px-[10px] max-[560px]:text-sm", className)}
      onClick={(event) => {
        onClick?.(event);
        context.kies(value);
      }}
      {...rest}
    >
      {children}
      {dot && <span className="w-[5px] h-[5px] rounded-full bg-red" aria-hidden="true" />}
    </button>
  );
});
