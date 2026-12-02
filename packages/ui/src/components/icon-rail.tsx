"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Tooltip } from "./tooltip";

export interface IconRailProps extends React.HTMLAttributes<HTMLElement> {
  /** Naam van de navigatie voor hulptechnologie. */
  "aria-label"?: string;
}

/** IconRail — smalle verticale pil met ronde icoonknoppen, zoals een app-dock aan de zijkant. */
export const IconRail = React.forwardRef<HTMLElement, IconRailProps>(function IconRail(
  { className, children, "aria-label": label = "Hoofdmenu", ...rest },
  ref
) {
  return (
    <nav ref={ref} aria-label={label} className={cn("lui-iconrail", className)} {...rest}>
      <ul className="lui-iconrail-list">{children}</ul>
    </nav>
  );
});

export interface IconRailItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: React.ReactNode;
  /** Naam van het item; ook de tooltip. */
  label: string;
  /** Rood bolletje met een aantal (of een korte tekst). */
  badge?: number | string;
  active?: boolean;
  /** Maakt er een link van in plaats van een knop. */
  href?: string;
  /** Lichte variant, bv. voor een profiel- of actieknop. */
  variant?: "default" | "light";
}

/** IconRailItem — ronde icoonknop met tooltip rechts en een optioneel badge. */
export const IconRailItem = React.forwardRef<HTMLButtonElement, IconRailItemProps>(function IconRailItem(
  { icon, label, badge, active, href, variant = "default", className, ...rest },
  ref
) {
  const toonBadge = badge !== undefined && badge !== 0 && badge !== "";
  const naam = toonBadge ? `${label} (${badge})` : label;
  const klassen = cn("lui-iconrail-item", variant === "light" && "lui-iconrail-item-light", className);
  const inhoud = (
    <>
      <span className="lui-iconrail-icon" aria-hidden="true">{icon}</span>
      {toonBadge && <span className="lui-iconrail-badge" aria-hidden="true">{badge}</span>}
    </>
  );

  return (
    <li className="lui-iconrail-li">
      <Tooltip content={label} side="right">
        {href ? (
          <a
            ref={ref as unknown as React.Ref<HTMLAnchorElement>}
            href={href}
            aria-label={naam}
            aria-current={active ? "page" : undefined}
            data-active={active ? "" : undefined}
            className={klassen}
          >
            {inhoud}
          </a>
        ) : (
          <button
            ref={ref}
            type="button"
            aria-label={naam}
            aria-current={active ? "page" : undefined}
            data-active={active ? "" : undefined}
            className={klassen}
            {...rest}
          >
            {inhoud}
          </button>
        )}
      </Tooltip>
    </li>
  );
});

/** IconRailSeparator — kleine ruimte tussen groepen iconen. */
export function IconRailSeparator() {
  return <li role="separator" className="lui-iconrail-sep" />;
}
