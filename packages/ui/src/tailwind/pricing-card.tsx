"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface PricingCardProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  /** Prijs zoals hij getoond wordt, bv. "€ 54,99". */
  price: React.ReactNode;
  /** Bv. "/ maand". */
  period?: React.ReactNode;
  description?: React.ReactNode;
  /** Klein label rechtsboven, bv. "Populair". */
  badge?: React.ReactNode;
  /** Uitgelicht plan: donker vlak en iets groter. */
  featured?: boolean;
  features?: React.ReactNode[];
  /** Hoofdknop en eventueel een tweede knop. */
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}

/**
 * PricingCard — één prijsplan met naam, prijs, knoppen en een lijst met wat erin zit.
 * Zet er drie naast elkaar in PricingGrid; op een smal scherm schuiven ze onder elkaar.
 */
export const PricingCard = React.forwardRef<HTMLElement, PricingCardProps>(function PricingCard(
  { name, price, period, description, badge, featured, features = [], action, secondaryAction, className, ...rest },
  ref
) {
  const id = React.useId();
  return (
    <article ref={ref} className={cn("ui-price flex flex-col gap-[12px] p-[20px] border border-solid border-border rounded-xl bg-surface text-text [transition:transform_var(--dur)_var(--ease-out),_box-shadow_var(--dur)_var(--ease)] hover:[transform:translateY(-3px)] hover:shadow-md data-[featured]:bg-[color:var(--sidebar-ink)] data-[featured]:border-[color:var(--sidebar-ink)] data-[featured]:text-[color:var(--sidebar-ink-strong)] data-[featured]:py-[28px] motion-reduce:[transition:none] motion-reduce:[transform:none] motion-reduce:hover:[transition:none] motion-reduce:hover:[transform:none]", className)} data-featured={featured ? "" : undefined} aria-labelledby={`${id}-naam`} {...rest}>
      <header className="flex items-center justify-between gap-[8px]">
        <h3 className="text-[color:inherit] [.ui-price[data-featured]_&]:text-[color:var(--sidebar-ink-strong)] m-0 text-[14px] font-[650]" id={`${id}-naam`}>
          {name}
        </h3>
        {badge && <span className="py-[3px] px-[9px] rounded-full bg-accent text-accent-fg text-[11px] font-[750]">{badge}</span>}
      </header>
      <p className="[&_strong]:text-[color:inherit] [.ui-price[data-featured]_&]:text-[color:var(--sidebar-ink-strong)] [.ui-price[data-featured]_&]:[&_strong]:text-[color:var(--sidebar-ink-strong)] [.ui-price[data-featured]_&]:[&_span]:opacity-[.82] m-0 flex items-baseline gap-[4px] [&_strong]:text-[30px] [&_strong]:font-[800] [&_strong]:tracking-[-.02em] [&_strong]:leading-[1.1] [&_span]:text-[13px] [&_span]:opacity-[.7]">
        <strong>{price}</strong>
        {period && <span>{period}</span>}
      </p>
      {description && <p className="[.ui-price[data-featured]_&]:text-[color:var(--sidebar-ink-strong)] [.ui-price[data-featured]_&]:opacity-[.82] m-0 text-[13px] opacity-[.75]">{description}</p>}
      {(action || secondaryAction) && (
        <div className="grid gap-[8px] [&>*]:w-full">
          {action}
          {secondaryAction}
        </div>
      )}
      {features.length > 0 && (
        <ul className="[.ui-price[data-featured]_&]:text-[color:var(--sidebar-ink-strong)] list-none m-[4px_0_0] p-[12px_0_0] border-t border-solid border-t-border grid gap-[8px] text-[13px] [.ui-price[data-featured]_&]:border-t-[color:color-mix(in_srgb,_currentColor_18%,_transparent)] [&_li]:flex [&_li]:items-start [&_li]:gap-[8px] [&_svg]:flex-none [&_svg]:mt-[2px] [&_svg]:text-green [.ui-price[data-featured]_&]:[&_svg]:text-accent">
          {features.map((f, i) => (
            <li key={i}>
              <Icon name="check" size={14} />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
});

/** PricingGrid — zet prijskaarten naast elkaar en op een smal scherm onder elkaar. */
export const PricingGrid = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function PricingGrid(
  { className, ...rest },
  ref
) {
  return <div ref={ref} className={cn("grid grid-cols-[repeat(auto-fit,_minmax(min(100%,_220px),_1fr))] gap-[14px] items-center w-full", className)} {...rest} />;
});
