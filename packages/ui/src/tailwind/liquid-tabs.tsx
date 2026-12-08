"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";
import { composeRefs } from "../lib/slot";

interface LiquidTabsContextValue {
  value: string;
  kies: (value: string) => void;
}
const LiquidTabsContext = React.createContext<LiquidTabsContextValue | null>(null);

export interface LiquidTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
}

/**
 * LiquidTabs — iconentabs met een bolletje dat als een druppel meevloeit: het rekt eerst uit
 * naar het nieuwe item en trekt dan zijn achterkant bij. Pijltoetsen wisselen van tab.
 */
export const LiquidTabs = React.forwardRef<HTMLDivElement, LiquidTabsProps>(function LiquidTabs(
  { value, defaultValue = "", onValueChange, className, children, style, "aria-label": label = "Navigatie", ...rest },
  ref
) {
  const [huidig, setHuidig] = useControllableState<string>({ value, defaultValue, onChange: onValueChange });
  const lijst = React.useRef<HTMLDivElement>(null);
  const [plek, setPlek] = React.useState<{ l: number; r: number; richting: "links" | "rechts" } | null>(null);

  React.useLayoutEffect(() => {
    const el = lijst.current;
    if (!el) return;
    const meet = () => {
      const actief = el.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!actief) return setPlek(null);
      const l = actief.offsetLeft;
      const r = el.clientWidth - (actief.offsetLeft + actief.offsetWidth);
      setPlek((oud) => ({ l, r, richting: oud && l < oud.l ? "links" : "rechts" }));
    };
    meet();
    if (typeof ResizeObserver === "undefined") return;
    const kijker = new ResizeObserver(meet);
    kijker.observe(el);
    return () => kijker.disconnect();
  }, [huidig, children]);

  return (
    <LiquidTabsContext.Provider value={{ value: huidig, kies: setHuidig }}>
      <div
        ref={composeRefs(lijst, ref)}
        role="tablist"
        aria-label={label}
        className={cn("ui-liquidtabs [--lui-lt-l:0px] [--lui-lt-r:0px] [--lui-lt-snel:.26s] [--lui-lt-traag:.4s] [--lui-lt-wacht:.12s] relative inline-flex gap-[6px] p-[6px] border border-solid border-border rounded-full bg-surface-2", className)}
        data-direction={plek?.richting}
        style={{
          ...style,
          ...(plek ? { ["--lui-lt-l" as string]: `${plek.l}px`, ["--lui-lt-r" as string]: `${plek.r}px` } : {}),
        }}
        onKeyDown={(event) => {
          const stap = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!stap && event.key !== "Home" && event.key !== "End") return;
          const tabs = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
          const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
          const doel =
            event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[tabs.length - 1] : tabs[(i + (stap ?? 0) + tabs.length) % tabs.length];
          if (!doel) return;
          event.preventDefault();
          doel.focus();
          doel.click();
        }}
        {...rest}
      >
        {plek && <span className="absolute z-[0] top-[6px] bottom-[6px] left-[var(--lui-lt-l)] right-[var(--lui-lt-r)] rounded-full bg-accent pointer-events-none [transition:left_var(--lui-lt-traag)_var(--ease-pop)_var(--lui-lt-wacht),_right_var(--lui-lt-snel)_var(--ease-out)] [.ui-liquidtabs[data-direction='links']_&]:[transition:left_var(--lui-lt-snel)_var(--ease-out),_right_var(--lui-lt-traag)_var(--ease-pop)_var(--lui-lt-wacht)] motion-reduce:[transition:none]" aria-hidden="true" />}
        {children}
      </div>
    </LiquidTabsContext.Provider>
  );
});

export interface LiquidTabProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "children"> {
  value: string;
  icon: React.ReactNode;
  /** Naam voor schermlezers en als tooltip, bv. "Ontdekken". */
  label: string;
}

export const LiquidTab = React.forwardRef<HTMLButtonElement, LiquidTabProps>(function LiquidTab(
  { value, icon, label, className, onClick, ...rest },
  ref
) {
  const context = React.useContext(LiquidTabsContext);
  if (!context) throw new Error("<LiquidTab> moet binnen <LiquidTabs> staan.");
  const actief = context.value === value;
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      aria-selected={actief}
      aria-label={label}
      title={label}
      tabIndex={actief ? 0 : -1}
      className={cn("relative z-[1] grid place-items-center w-[44px] h-[44px] p-0 border-0 rounded-full bg-transparent text-text-2 cursor-pointer [transition:color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:text-text active:[transform:scale(.9)] focus-visible:outline-none focus-visible:shadow-ring aria-selected:text-accent-fg [&_svg]:w-[20px] [&_svg]:h-[20px]", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.kies(value);
      }}
      {...rest}
    >
      {icon}
    </button>
  );
});
