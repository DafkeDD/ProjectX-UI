"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface NotificationBellProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Aantal nieuwe meldingen. Stijgt het, dan rinkelt de bel en springt het bolletje op. */
  count?: number;
  /** Hoger dan dit toont "99+". */
  max?: number;
  /** Naam voor schermlezers; het aantal komt er vanzelf bij. */
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
}

/**
 * NotificationBell — belknop met teller. Komt er een melding bij, dan slingert de bel heen
 * en weer en springt het rode bolletje op. Met reduced motion verandert alleen het getal.
 */
export const NotificationBell = React.forwardRef<HTMLButtonElement, NotificationBellProps>(function NotificationBell(
  { count = 0, max = 99, label = "Meldingen", size = "md", className, ...rest },
  ref
) {
  const vorige = React.useRef(count);
  const [beurt, setBeurt] = React.useState(0);
  React.useEffect(() => {
    if (count > vorige.current) setBeurt((b) => b + 1);
    vorige.current = count;
  }, [count]);

  const tekst = count > max ? `${max}+` : String(count);
  const maat = { xs: 15, sm: 16, md: 20, lg: 24 }[size];

  return (
    <button
      ref={ref}
      type="button"
      className={cn("ui-bell relative grid place-items-center flex-none w-[44px] h-[44px] p-0 border border-solid border-border rounded-lg bg-surface-2 text-text cursor-pointer [transition:background_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] data-[size=xs]:w-[28px] data-[size=xs]:h-[28px] data-[size=xs]:rounded-sm data-[size=sm]:w-[34px] data-[size=sm]:h-[34px] data-[size=sm]:rounded-md data-[size=lg]:w-[56px] data-[size=lg]:h-[56px] data-[size=lg]:rounded-xl hover:bg-surface-3 active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring", className)}
      data-size={size}
      aria-label={count > 0 ? `${label}, ${count} nieuw` : label}
      {...rest}
    >
      <span key={beurt} className="grid place-items-center [transform-origin:50%_2px] data-[ring]:[animation:lui-bell-ring_.9s_var(--ease-out)] motion-reduce:data-[ring]:[animation:none]" data-ring={beurt > 0 ? "" : undefined} aria-hidden="true">
        <Icon name="bell" size={maat} />
      </span>
      {count > 0 && (
        <span key={`b${beurt}`} className="absolute top-[-6px] right-[-6px] grid place-items-center min-w-[20px] h-[20px] py-0 px-[5px] [.ui-bell[data-size=xs]_&]:top-[-3px] [.ui-bell[data-size=xs]_&]:right-[-4px] [.ui-bell[data-size=xs]_&]:min-w-[15px] [.ui-bell[data-size=xs]_&]:h-[15px] [.ui-bell[data-size=xs]_&]:px-[3px] [.ui-bell[data-size=xs]_&]:text-[9px] rounded-full bg-red text-text-inv shadow-[0_0_0_2px_var(--surface)] text-[11px] font-[750] leading-[1] tabular-nums data-[pop]:[animation:lui-bell-pop_.45s_var(--ease-pop)] motion-reduce:data-[pop]:[animation:none]" data-pop={beurt > 0 ? "" : undefined} aria-hidden="true">
          {tekst}
        </span>
      )}
    </button>
  );
});
