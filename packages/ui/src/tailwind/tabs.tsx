"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TABS_LIST: Record<string, string> = {
  "line": "ui-tabs-list-line border-b border-solid border-b-border mb-[20px] overflow-x-auto",
  "pill": "ui-tabs-list-pill bg-surface-3 rounded-sm p-[3px] gap-[2px] self-start mb-[18px]",
  "solid": "ui-tabs-list-solid bg-surface border border-solid border-border rounded-md p-[4px] gap-[3px] self-start mb-[18px] shadow-xs",
};

interface TabsContextValue {
  value: string | undefined;
  setValue: (value: string) => void;
  variant: "line" | "pill" | "solid";
  baseId: string;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabs(component: string): TabsContextValue {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error(`<${component}> moet binnen <Tabs> staan.`);
  return context;
}

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "line" | "pill" | "solid";
}

/** Tabs — tabbladen met pijltjesnavigatie (line, pill of solid). */
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value, defaultValue, onValueChange, variant = "line", className, children, ...rest },
  ref
) {
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });
  const baseId = React.useId();

  return (
    <TabsContext.Provider value={{ value: current, setValue: setCurrent, variant, baseId }}>
      <div ref={ref} className={cn("flex flex-col min-w-0", className)} {...rest}>
        {children}
      </div>
    </TabsContext.Provider>
  );
});

export const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function TabsList({ className, children, onKeyDown, ...rest }, ref) {
    const { variant, value } = useTabs("TabsList");
    const inner = React.useRef<HTMLDivElement | null>(null);
    // Eén indicator die naar het actieve tabblad glijdt, in plaats van een
    // rand of achtergrond die per tabblad aan- en uitspringt.
    const [balk, setBalk] = React.useState<{ x: number; w: number; klaar: boolean } | null>(null);

    React.useEffect(() => {
      const lijst = inner.current;
      if (!lijst) return;
      const meet = () => {
        const actief = lijst.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
        if (!actief) {
          setBalk(null);
          return;
        }
        setBalk((vorig) => ({ x: actief.offsetLeft, w: actief.offsetWidth, klaar: vorig !== null }));
      };
      meet();
      const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(meet) : null;
      observer?.observe(lijst);
      lijst.querySelectorAll('[role="tab"]').forEach((tab) => observer?.observe(tab));
      return () => observer?.disconnect();
    }, [value]);

    return (
      <div
        ref={(node) => {
          inner.current = node;
          if (typeof ref === "function") ref(node as HTMLDivElement);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        role="tablist"
        data-indicator={balk ? "" : undefined}
        className={cn("ui-tabs-list flex gap-[4px] min-w-0 relative", `${KLASSEN_TABS_LIST[String(variant)] ?? ""}`, className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          const tabs = Array.from(
            inner.current?.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])') ?? []
          );
          const index = tabs.indexOf(document.activeElement as HTMLElement);
          if (index === -1) return;
          if (event.key === "ArrowRight") {
            event.preventDefault();
            tabs[(index + 1) % tabs.length].focus();
            tabs[(index + 1) % tabs.length].click();
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            const previous = tabs[(index - 1 + tabs.length) % tabs.length];
            previous.focus();
            previous.click();
          }
        }}
        {...rest}
      >
        {balk && (
          <span
            className="absolute left-0 z-[0] pointer-events-none [transition:transform_.34s_var(--ease-pop),_width_.34s_var(--ease-pop)] [&:not([data-ready])]:[transition:none] [.ui-tabs-list-line>&]:bottom-0 [.ui-tabs-list-line>&]:h-[2px] [.ui-tabs-list-line>&]:rounded-[2px] [.ui-tabs-list-line>&]:bg-accent [.ui-tabs-list-pill>&]:top-[3px] [.ui-tabs-list-pill>&]:bottom-[3px] [.ui-tabs-list-pill>&]:rounded-xs [.ui-tabs-list-pill>&]:bg-surface [.ui-tabs-list-pill>&]:shadow-xs [.ui-tabs-list-solid>&]:top-[4px] [.ui-tabs-list-solid>&]:bottom-[4px] [.ui-tabs-list-solid>&]:rounded-xs [.ui-tabs-list-solid>&]:bg-accent-tint"
            aria-hidden="true"
            data-ready={balk.klaar ? "" : undefined}
            style={{ width: balk.w, transform: `translateX(${balk.x}px)` }}
          />
        )}
        {children}
      </div>
    );
  }
);

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  icon?: React.ReactNode;
  /** Telling of status rechts van het label. */
  badge?: React.ReactNode;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, icon, badge, className, children, disabled, ...rest },
  ref
) {
  const { value: current, setValue, baseId } = useTabs("TabsTrigger");
  const active = current === value;

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-controls={`${baseId}-panel-${value}`}
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      disabled={disabled}
      data-state={active ? "active" : "inactive"}
      className={cn("ui-tab inline-flex items-center gap-[8px] border-0 bg-transparent cursor-pointer text-base font-semibold text-text-3 whitespace-nowrap [transition:color_var(--dur-fast),_background_var(--dur-fast),_border-color_var(--dur-fast)] focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-xs disabled:opacity-[.45] disabled:cursor-not-allowed [.ui-tabs-list-line_&]:p-[calc(10px_*_var(--density))_14px] [.ui-tabs-list-line_&]:border-b-[2px] [.ui-tabs-list-line_&]:border-solid [.ui-tabs-list-line_&]:border-b-transparent [.ui-tabs-list-line_&]:mb-[-1px] [.ui-tabs-list-line_&]:[&:hover:not(:disabled)]:text-text [.ui-tabs-list-line_&]:data-[state=active]:text-accent-active [.ui-tabs-list-line_&]:data-[state=active]:border-b-accent [.ui-tabs-list-pill_&]:h-[calc(32px_*_var(--density))] [.ui-tabs-list-pill_&]:py-0 [.ui-tabs-list-pill_&]:px-[13px] [.ui-tabs-list-pill_&]:rounded-xs [.ui-tabs-list-pill_&]:text-[13px] [.ui-tabs-list-solid_&]:h-[calc(32px_*_var(--density))] [.ui-tabs-list-solid_&]:py-0 [.ui-tabs-list-solid_&]:px-[13px] [.ui-tabs-list-solid_&]:rounded-xs [.ui-tabs-list-solid_&]:text-[13px] [.ui-tabs-list-pill_&]:[&:hover:not(:disabled)]:text-text [.ui-tabs-list-solid_&]:[&:hover:not(:disabled)]:text-text [.ui-tabs-list-pill_&]:data-[state=active]:bg-surface [.ui-tabs-list-pill_&]:data-[state=active]:text-text [.ui-tabs-list-pill_&]:data-[state=active]:shadow-xs [.ui-tabs-list-solid_&]:data-[state=active]:bg-accent-tint [.ui-tabs-list-solid_&]:data-[state=active]:text-accent-active [.ui-tabs-list_&]:relative [.ui-tabs-list_&]:z-[1] [.ui-tabs-list-line[data-indicator]_&]:data-[state=active]:border-b-transparent [.ui-tabs-list-pill[data-indicator]_&]:data-[state=active]:bg-transparent [.ui-tabs-list-pill[data-indicator]_&]:data-[state=active]:shadow-none [.ui-tabs-list-solid[data-indicator]_&]:data-[state=active]:bg-transparent [.ui-tabs-list-solid[data-indicator]_&]:data-[state=active]:shadow-none", className)}
      onClick={() => setValue(value)}
      {...rest}
    >
      {icon && <span className="inline-flex [&_svg]:w-[16px] [&_svg]:h-[16px]">{icon}</span>}
      {children}
      {badge !== undefined && <span className="inline-grid place-items-center min-w-[19px] h-[19px] py-0 px-[6px] rounded-full bg-surface-3 text-text-2 text-[11px] font-bold [.ui-tabs-list-line_.ui-tab[data-state='active']_&]:bg-accent-tint-2 [.ui-tabs-list-line_.ui-tab[data-state='active']_&]:text-accent-active">{badge}</span>}
    </button>
  );
});

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Houdt de inhoud gemonteerd wanneer het tabblad niet actief is. */
  keepMounted?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { value, keepMounted, className, children, ...rest },
  ref
) {
  const { value: current, baseId } = useTabs("TabsContent");
  const active = current === value;
  if (!active && !keepMounted) return null;

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={!active || undefined}
      tabIndex={0}
      className={cn("focus-visible:outline-none [animation:lui-fade-in_.28s_var(--ease-out)_both] [&[hidden]]:[animation:none]", className)}
      {...rest}
    >
      {children}
    </div>
  );
});
