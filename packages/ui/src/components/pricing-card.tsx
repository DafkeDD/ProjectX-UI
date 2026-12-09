"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <article ref={ref} className={cn("lui-price", className)} data-featured={featured ? "" : undefined} aria-labelledby={`${id}-naam`} {...rest}>
      <header className="lui-price-head">
        <h3 className="lui-price-name" id={`${id}-naam`}>
          {name}
        </h3>
        {badge && <span className="lui-price-badge">{badge}</span>}
      </header>
      <p className="lui-price-amount">
        <strong>{price}</strong>
        {period && <span>{period}</span>}
      </p>
      {description && <p className="lui-price-desc">{description}</p>}
      {(action || secondaryAction) && (
        <div className="lui-price-actions">
          {action}
          {secondaryAction}
        </div>
      )}
      {features.length > 0 && (
        <ul className="lui-price-features">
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
  return <div ref={ref} className={cn("lui-price-grid", className)} {...rest} />;
});
