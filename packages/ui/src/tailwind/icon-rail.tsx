"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <nav ref={ref} aria-label={label} className={cn("inline-flex p-[8px] rounded-full bg-[color:color-mix(in_srgb,_var(--surface)_60%,_transparent)] border border-solid border-[color:color-mix(in_srgb,_var(--text)_10%,_transparent)] shadow-md [backdrop-filter:blur(18px)_saturate(150%)]", className)} {...rest}>
      <ul className="flex flex-col items-center gap-[6px] m-0 p-0 list-none">{children}</ul>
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
  const klassen = cn("relative grid place-items-center w-[calc(40px_*_var(--density))] h-[calc(40px_*_var(--density))] p-0 border-0 rounded-full bg-transparent text-text-2 cursor-pointer no-underline [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-[color:color-mix(in_srgb,_var(--text)_9%,_transparent)] hover:text-text active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring data-[active]:bg-accent data-[active]:text-accent-fg data-[active]:shadow-[0_6px_16px_color-mix(in_srgb,_var(--accent)_45%,_transparent)]", variant === "light" && "bg-surface text-text shadow-sm", className);
  const inhoud = (
    <>
      <span className="inline-flex [&_svg]:w-[18px] [&_svg]:h-[18px]" aria-hidden="true">{icon}</span>
      {toonBadge && <span className="absolute top-[3px] right-[3px] min-w-[15px] h-[15px] py-0 px-[4px] grid place-items-center rounded-full bg-red text-[color:white] text-[9.5px] font-bold leading-[1] shadow-[0_0_0_2px_var(--surface)]" aria-hidden="true">{badge}</span>}
    </>
  );

  return (
    <li className="list-none flex">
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
  return <li role="separator" className="list-none h-[10px]" />;
}
