"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-bell", className)}
      data-size={size}
      aria-label={count > 0 ? `${label}, ${count} nieuw` : label}
      {...rest}
    >
      <span key={beurt} className="lui-bell-icon" data-ring={beurt > 0 ? "" : undefined} aria-hidden="true">
        <Icon name="bell" size={maat} />
      </span>
      {count > 0 && (
        <span key={`b${beurt}`} className="lui-bell-badge" data-pop={beurt > 0 ? "" : undefined} aria-hidden="true">
          {tekst}
        </span>
      )}
    </button>
  );
});
