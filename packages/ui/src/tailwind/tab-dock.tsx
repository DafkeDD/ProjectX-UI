"use client";
import * as React from "react";
import { cn } from "./tw";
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
        className={cn("ui-tabdock [--lui-tabdock-x:0px] [--lui-tabdock-w:0px] inline-flex max-w-full p-[6px] rounded-full bg-surface border border-solid border-border shadow-md data-[variant=lift]:pt-[10px] data-[variant=spotlight]:overflow-hidden", className)}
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
          className="relative flex items-stretch min-w-0 [.ui-tabdock[data-variant='expand']_&]:gap-[4px]"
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
            <span className="absolute z-[0] pointer-events-none left-[var(--lui-tabdock-x)] w-[var(--lui-tabdock-w)] [transition:left_var(--dur-slow)_var(--ease-out),_width_var(--dur-slow)_var(--ease-out)] [.ui-tabdock[data-variant='pill']_&]:top-0 [.ui-tabdock[data-variant='pill']_&]:bottom-0 [.ui-tabdock[data-variant='pill']_&]:rounded-full [.ui-tabdock[data-variant='pill']_&]:bg-[color:color-mix(in_srgb,_var(--lui-tabdock-ac,_var(--accent))_13%,_var(--surface))] [.ui-tabdock[data-variant='pill']_&]:border [.ui-tabdock[data-variant='pill']_&]:border-solid [.ui-tabdock[data-variant='pill']_&]:border-[color:color-mix(in_srgb,_var(--lui-tabdock-ac,_var(--accent))_24%,_transparent)] [.ui-tabdock[data-variant='notch']_&]:top-[-24px] [.ui-tabdock[data-variant='notch']_&]:h-[34px] [.ui-tabdock[data-variant='notch']_&]:w-[60px] [.ui-tabdock[data-variant='notch']_&]:left-[calc(var(--lui-tabdock-x)_+_var(--lui-tabdock-w)_/_2_-_30px)] [.ui-tabdock[data-variant='notch']_&]:rounded-[30px_30px_0_0] [.ui-tabdock[data-variant='notch']_&]:bg-surface [.ui-tabdock[data-variant='notch']_&]:border [.ui-tabdock[data-variant='notch']_&]:border-solid [.ui-tabdock[data-variant='notch']_&]:border-border [.ui-tabdock[data-variant='notch']_&]:border-b-0 [.ui-tabdock[data-variant='notch']_&]:after:content-[''] [.ui-tabdock[data-variant='notch']_&]:after:absolute [.ui-tabdock[data-variant='notch']_&]:after:left-0 [.ui-tabdock[data-variant='notch']_&]:after:right-0 [.ui-tabdock[data-variant='notch']_&]:after:bottom-[-8px] [.ui-tabdock[data-variant='notch']_&]:after:h-[10px] [.ui-tabdock[data-variant='notch']_&]:after:bg-surface [.ui-tabdock[data-variant='spotlight']_&]:top-[-6px] [.ui-tabdock[data-variant='spotlight']_&]:bottom-0 [.ui-tabdock[data-variant='spotlight']_&]:bg-[linear-gradient(to_bottom,_color-mix(in_srgb,_var(--accent)_26%,_transparent),_transparent_92%)] [.ui-tabdock[data-variant='spotlight']_&]:[clip-path:polygon(30%_0,_70%_0,_100%_100%,_0_100%)] [.ui-tabdock[data-variant='spotlight']_&]:before:content-[''] [.ui-tabdock[data-variant='spotlight']_&]:before:absolute [.ui-tabdock[data-variant='spotlight']_&]:before:top-0 [.ui-tabdock[data-variant='spotlight']_&]:before:left-[30%] [.ui-tabdock[data-variant='spotlight']_&]:before:right-[30%] [.ui-tabdock[data-variant='spotlight']_&]:before:h-[3px] [.ui-tabdock[data-variant='spotlight']_&]:before:rounded-[0_0_var(--r-full)_var(--r-full)] [.ui-tabdock[data-variant='spotlight']_&]:before:bg-accent motion-reduce:[transition:none]" aria-hidden="true" />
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
      className={cn("ui-tabdock-item relative z-[1] flex-1 min-w-[56px] flex flex-col items-center justify-center gap-[3px] h-[52px] py-0 px-[12px] border-0 rounded-full bg-transparent text-text-3 cursor-pointer [transition:color_var(--dur)_var(--ease)] hover:text-text focus-visible:outline-none focus-visible:shadow-ring data-[active]:text-[color:var(--lui-tabdock-c,_var(--accent))] [.ui-tabdock[data-variant='expand']_&]:flex-none [.ui-tabdock[data-variant='expand']_&]:flex-row [.ui-tabdock[data-variant='expand']_&]:gap-0 [.ui-tabdock[data-variant='expand']_&]:h-[40px] [.ui-tabdock[data-variant='expand']_&]:min-w-[40px] [.ui-tabdock[data-variant='expand']_&]:py-0 [.ui-tabdock[data-variant='expand']_&]:px-[10px] [.ui-tabdock[data-variant='expand']_&]:[transition:color_var(--dur)_var(--ease),_background_var(--dur-slow)_var(--ease-out),_padding_var(--dur-slow)_var(--ease-out)] [.ui-tabdock[data-variant='expand']_&]:data-[active]:p-[0_16px_0_12px] [.ui-tabdock[data-variant='expand']_&]:data-[active]:[background:var(--lui-tabdock-c,_var(--accent))] [.ui-tabdock[data-variant='expand']_&]:data-[active]:text-accent-fg [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:content-[''] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:absolute [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:bottom-[4px] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:left-[50%] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:[translate:-50%_0] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:w-[4px] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:h-[4px] [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:rounded-full [.ui-tabdock[data-variant='lift']_&]:data-[active]:after:bg-accent max-[420px]:py-0 max-[420px]:px-[6px] max-[420px]:min-w-[48px]", className)}
      style={color ? { ...style, ["--lui-tabdock-c" as string]: color } : style}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) context.kies(value);
      }}
      {...rest}
    >
      <span className="relative grid place-items-center flex-none w-[24px] h-[24px] rounded-full [transition:transform_var(--dur-slow)_var(--ease-pop),_background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_box-shadow_var(--dur)_var(--ease)] [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:w-[44px] [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:h-[44px] [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:[transform:translateY(-26px)] [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:bg-accent [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:text-accent-fg [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:shadow-[0_0_0_5px_var(--surface),_var(--sh-md)] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:[transform:translateY(-18px)] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:w-[36px] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:h-[36px] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:bg-[color:color-mix(in_srgb,_var(--accent)_14%,_var(--surface))] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:text-accent motion-reduce:[transition:none]">
        {icon}
        {badge !== undefined && badge !== false && (
          <span className={cn("absolute top-[-5px] left-[calc(50%_+_4px)] grid place-items-center min-w-[16px] h-[16px] py-0 px-[4px] rounded-full bg-red text-text-inv text-[9.5px] font-[800] leading-[1] shadow-[0_0_0_2px_var(--surface)] [.ui-tabdock[data-variant='expand']_&]:left-[calc(50%_+_2px)]", badge === true && "min-w-[8px] h-[8px] p-0 top-[-1px] left-[calc(50%_+_6px)]")}>{badge === true ? null : badge}</span>
        )}
      </span>
      <span className="text-[10.5px] font-[650] tracking-[.01em] whitespace-nowrap [transition:transform_var(--dur-slow)_var(--ease-out)] [.ui-tabdock[data-variant='expand']_&]:max-w-0 [.ui-tabdock[data-variant='expand']_&]:overflow-hidden [.ui-tabdock[data-variant='expand']_&]:opacity-[0] [.ui-tabdock[data-variant='expand']_&]:text-[12.5px] [.ui-tabdock[data-variant='expand']_&]:[transition:max-width_var(--dur-slow)_var(--ease-out),_opacity_var(--dur)_var(--ease),_margin_var(--dur-slow)_var(--ease-out)] [.ui-tabdock[data-variant='expand']_.ui-tabdock-item[data-active]_&]:max-w-[12ch] [.ui-tabdock[data-variant='expand']_.ui-tabdock-item[data-active]_&]:opacity-[1] [.ui-tabdock[data-variant='expand']_.ui-tabdock-item[data-active]_&]:ms-[7px] [.ui-tabdock[data-variant='lift']_.ui-tabdock-item[data-active]_&]:[transform:translateY(-14px)] [.ui-tabdock[data-variant='notch']_.ui-tabdock-item[data-active]_&]:[transform:translateY(-8px)] max-[420px]:text-[10px] motion-reduce:[transition:none]">{children}</span>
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
    <span className="relative z-[2] [flex:0_0_64px] grid place-items-center">
      <button ref={ref} type="button" aria-label={label} className={cn("grid place-items-center w-[54px] h-[54px] mt-[-30px] p-0 border-0 rounded-full cursor-pointer bg-accent text-accent-fg shadow-[0_0_0_5px_var(--surface),_var(--sh-md)] [transition:transform_var(--dur)_var(--ease-pop),_background_var(--dur)_var(--ease)] hover:bg-accent-hover hover:[transform:translateY(-2px)] active:[transform:scale(.95)] focus-visible:outline-none focus-visible:shadow-[0_0_0_5px_var(--surface),_var(--ring)] motion-reduce:[transition:none]", className)} {...rest}>
        {children}
      </button>
    </span>
  );
});
