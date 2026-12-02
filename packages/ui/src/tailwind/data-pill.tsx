"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_DATAPILL: Record<string, string> = {
  "icon": "inline-flex self-center text-[color:var(--lui-pill-color)] [&_svg]:w-[14px] [&_svg]:h-[14px]",
  "label": "font-semibold",
  "value": "text-[13px] font-bold text-text tabular-nums [.ui-datapill-sm_&]:text-[12px]",
  "unit": "[font-style:normal] text-[11px] text-text-3",
  "sm": "ui-datapill-sm py-[3px] px-[8px] text-[11px]",
  "accent": "[--lui-pill-color:var(--accent)] bg-accent-tint border-accent-border",
  "green": "[--lui-pill-color:var(--green)] bg-green-tint border-green-border",
  "amber": "[--lui-pill-color:var(--amber)] bg-amber-tint border-amber-border",
  "red": "[--lui-pill-color:var(--red)] bg-red-tint border-red-border",
  "blue": "[--lui-pill-color:var(--blue)] bg-blue-tint border-blue-border",
  "violet": "[--lui-pill-color:var(--violet)] bg-violet-tint border-violet-border",
};

const KLASSEN_DATAPILL_2: Record<string, string> = {
  "icon": "inline-flex self-center text-[color:var(--lui-pill-color)] [&_svg]:w-[14px] [&_svg]:h-[14px]",
  "label": "font-semibold",
  "value": "text-[13px] font-bold text-text tabular-nums [.ui-datapill-sm_&]:text-[12px]",
  "unit": "[font-style:normal] text-[11px] text-text-3",
  "sm": "ui-datapill-sm py-[3px] px-[8px] text-[11px]",
  "accent": "[--lui-pill-color:var(--accent)] bg-accent-tint border-accent-border",
  "green": "[--lui-pill-color:var(--green)] bg-green-tint border-green-border",
  "amber": "[--lui-pill-color:var(--amber)] bg-amber-tint border-amber-border",
  "red": "[--lui-pill-color:var(--red)] bg-red-tint border-red-border",
  "blue": "[--lui-pill-color:var(--blue)] bg-blue-tint border-blue-border",
  "violet": "[--lui-pill-color:var(--violet)] bg-violet-tint border-violet-border",
};

export interface DataPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Eenheid achter de waarde, bv. "mmHg" of "µm". */
  unit?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "neutral" | "accent" | "green" | "amber" | "red" | "blue" | "violet";
  size?: "sm" | "md";
}

/** DataPill — compacte meetwaarde: label, waarde en eenheid op één regel. */
export const DataPill = React.forwardRef<HTMLSpanElement, DataPillProps>(function DataPill(
  { label, value, unit, icon, tone = "neutral", size = "md", className, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      className={cn("[--lui-pill-color:var(--text-3)] inline-flex items-baseline gap-[6px] py-[5px] px-[11px] rounded-full bg-surface-2 border border-solid border-border text-[12px] text-text-3 whitespace-nowrap", `${KLASSEN_DATAPILL[String(tone)] ?? ""}`, `${KLASSEN_DATAPILL_2[String(size)] ?? ""}`, className)}
      {...rest}
    >
      {icon && <span className="inline-flex self-center text-[color:var(--lui-pill-color)] [&_svg]:w-[14px] [&_svg]:h-[14px]">{icon}</span>}
      <span className="font-semibold">{label}</span>
      <b className="text-[13px] font-bold text-text tabular-nums [.ui-datapill-sm_&]:text-[12px]">{value}</b>
      {unit && <em className="[font-style:normal] text-[11px] text-text-3">{unit}</em>}
    </span>
  );
});
