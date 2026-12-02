"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";
import { Switch } from "./switch";

export type FeatureTileTone = "accent" | "green" | "blue" | "violet" | "amber" | "red";

export interface FeatureTileProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Kleur van de tegel als hij aanstaat. Uit = een neutrale tegel. */
  tone?: FeatureTileTone;
  /** Groot icoon of beeld in het midden. */
  icon?: React.ReactNode;
  /** Regel onderaan links, bv. "85% afgeleverd". */
  footer?: React.ReactNode;
  /** Knop of icoon onderaan rechts. */
  action?: React.ReactNode;
  /** Toon een schakelaar rechtsboven. Staat ook aan zodra checked of defaultChecked meegegeven is. */
  toggle?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Kleine tegel: minder hoog, kleiner icoon. */
  size?: "sm" | "md";
}

/**
 * FeatureTile — tegel voor één functie met een aan/uit-schakelaar. Aan krijgt hij
 * zijn kleur, uit wordt hij neutraal: je ziet in één oogopslag wat er loopt.
 */
export const FeatureTile = React.forwardRef<HTMLDivElement, FeatureTileProps>(function FeatureTile(
  {
    title, subtitle, tone = "accent", icon, footer, action, toggle,
    checked, defaultChecked, onCheckedChange, size = "md", className, children, ...rest
  },
  ref
) {
  const heeftSchakelaar = toggle ?? (checked !== undefined || defaultChecked !== undefined);
  const [aan, setAan] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked ?? true,
    onChange: onCheckedChange,
  });
  const titelId = React.useId();

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titelId}
      data-state={aan ? "on" : "off"}
      className={cn("lui-ftile", `lui-ftile-${tone}`, `lui-ftile-${size}`, className)}
      {...rest}
    >
      <div className="lui-ftile-head">
        <div className="lui-ftile-titles">
          <span id={titelId} className="lui-ftile-title">{title}</span>
          {subtitle && <span className="lui-ftile-subtitle">{subtitle}</span>}
        </div>
        {heeftSchakelaar && (
          <Switch size="sm" checked={aan} onCheckedChange={setAan} aria-labelledby={titelId} className="lui-ftile-switch" />
        )}
      </div>
      {icon && <div className="lui-ftile-icon">{icon}</div>}
      {children}
      {(footer || action) && (
        <div className="lui-ftile-foot">
          <span className="lui-ftile-footer">{footer}</span>
          {action}
        </div>
      )}
    </div>
  );
});
