"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";
import { Switch } from "./switch";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_FTILE: Record<string, string> = {
  "green": "[--lui-ftile-kleur:var(--green)]",
  "blue": "[--lui-ftile-kleur:var(--blue)]",
  "violet": "[--lui-ftile-kleur:var(--violet)]",
  "amber": "[--lui-ftile-kleur:var(--amber)]",
  "red": "[--lui-ftile-kleur:var(--red)]",
  "md": "min-h-[200px]",
  "sm": "ui-ftile-sm min-h-[130px] p-[12px_12px_10px] gap-[8px]",
  "head": "flex items-start justify-between gap-[10px]",
  "titles": "flex flex-col gap-[1px] min-w-0",
  "title": "text-md font-[650] tracking-[-.01em] [.ui-ftile-sm_&]:text-sm",
  "subtitle": "text-xs opacity-[.7]",
  "switch": "flex-none [.ui-ftile[data-state='on']_&]:bg-[color:color-mix(in_srgb,_white_32%,_transparent)]",
  "icon": "flex-1 grid place-items-center min-h-0 [.ui-ftile-sm_&]:[place-items:center_start]",
  "foot": "flex items-center justify-between gap-[10px] text-sm mt-auto",
  "footer": "opacity-[.85] min-w-0",
};

const KLASSEN_FTILE_2: Record<string, string> = {
  "green": "[--lui-ftile-kleur:var(--green)]",
  "blue": "[--lui-ftile-kleur:var(--blue)]",
  "violet": "[--lui-ftile-kleur:var(--violet)]",
  "amber": "[--lui-ftile-kleur:var(--amber)]",
  "red": "[--lui-ftile-kleur:var(--red)]",
  "md": "min-h-[200px]",
  "sm": "ui-ftile-sm min-h-[130px] p-[12px_12px_10px] gap-[8px]",
  "head": "flex items-start justify-between gap-[10px]",
  "titles": "flex flex-col gap-[1px] min-w-0",
  "title": "text-md font-[650] tracking-[-.01em] [.ui-ftile-sm_&]:text-sm",
  "subtitle": "text-xs opacity-[.7]",
  "switch": "flex-none [.ui-ftile[data-state='on']_&]:bg-[color:color-mix(in_srgb,_white_32%,_transparent)]",
  "icon": "flex-1 grid place-items-center min-h-0 [.ui-ftile-sm_&]:[place-items:center_start]",
  "foot": "flex items-center justify-between gap-[10px] text-sm mt-auto",
  "footer": "opacity-[.85] min-w-0",
};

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
      className={cn("ui-ftile [--lui-ftile-kleur:var(--accent)] relative min-w-0 flex flex-col gap-[10px] p-[16px_16px_14px] rounded-xl bg-[color:color-mix(in_srgb,_var(--surface)_58%,_transparent)] border border-solid border-[color:color-mix(in_srgb,_var(--text)_10%,_transparent)] text-text [transition:background_var(--dur-slow)_var(--ease-out),_color_var(--dur-slow)_var(--ease-out),_box-shadow_var(--dur-slow)_var(--ease-out)] data-[state=on]:bg-[linear-gradient(160deg,_color-mix(in_srgb,_var(--lui-ftile-kleur)_85%,_white),_var(--lui-ftile-kleur))] data-[state=on]:border-transparent data-[state=on]:text-[color:white] data-[state=on]:shadow-[0_10px_28px_color-mix(in_srgb,_var(--lui-ftile-kleur)_35%,_transparent)] motion-reduce:[transition:none]", `${KLASSEN_FTILE[String(tone)] ?? ""}`, `${KLASSEN_FTILE_2[String(size)] ?? ""}`, className)}
      {...rest}
    >
      <div className="flex items-start justify-between gap-[10px]">
        <div className="flex flex-col gap-[1px] min-w-0">
          <span id={titelId} className="text-md font-[650] tracking-[-.01em] [.ui-ftile-sm_&]:text-sm">{title}</span>
          {subtitle && <span className="text-xs opacity-[.7]">{subtitle}</span>}
        </div>
        {heeftSchakelaar && (
          <Switch size="sm" checked={aan} onCheckedChange={setAan} aria-labelledby={titelId} className="flex-none [.ui-ftile[data-state='on']_&]:bg-[color:color-mix(in_srgb,_white_32%,_transparent)]" />
        )}
      </div>
      {icon && <div className="flex-1 grid place-items-center min-h-0 [.ui-ftile-sm_&]:[place-items:center_start]">{icon}</div>}
      {children}
      {(footer || action) && (
        <div className="flex items-center justify-between gap-[10px] text-sm mt-auto">
          <span className="opacity-[.85] min-w-0">{footer}</span>
          {action}
        </div>
      )}
    </div>
  );
});
