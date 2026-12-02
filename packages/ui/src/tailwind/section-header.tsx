"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SECTION_HEADER: Record<string, string> = {
  "divider": "pb-[12px] border-b border-solid border-b-border",
  "sm": "ui-section-header-sm mb-[10px] gap-[8px]",
};

const KLASSEN_SECTION_2: Record<string, string> = {
  "header": "[--lui-section-color:var(--accent)] flex items-center gap-[10px] mb-[14px] min-w-0 [.ui-workspace-panel>&]:last:mb-0",
  "header-divider": "pb-[12px] border-b border-solid border-b-border",
  "accent": "[--lui-section-color:var(--accent)]",
  "green": "[--lui-section-color:var(--green)]",
  "amber": "[--lui-section-color:var(--amber)]",
  "red": "[--lui-section-color:var(--red)]",
  "blue": "[--lui-section-color:var(--blue)]",
  "violet": "[--lui-section-color:var(--violet)]",
  "neutral": "[--lui-section-color:var(--text-3)]",
  "bar": "flex-none w-[3px] h-[15px] rounded-full bg-[color:var(--lui-section-color)] [.ui-section-header-sm_&]:h-[12px] [.ui-section-header-sm_&]:w-[2.5px]",
  "icon": "inline-flex flex-none text-[color:var(--lui-section-color)] [&_svg]:w-[16px] [&_svg]:h-[16px]",
  "text": "flex-1 min-w-0",
  "title": "text-[13px] font-bold tracking-[.01em] text-text flex items-baseline gap-[6px] min-w-0 [.ui-section-header-sm_&]:text-[11.5px] [.ui-section-header-sm_&]:tracking-[.05em] [.ui-section-header-sm_&]:uppercase",
  "count": "text-[12px] font-medium text-text-3",
  "description": "text-sm text-text-3 mt-[2px] leading-[1.45]",
  "actions": "flex-none flex items-center gap-[8px] ml-auto",
  "header-sm": "ui-section-header-sm mb-[10px] gap-[8px]",
};

export type SectionTone = "accent" | "green" | "amber" | "red" | "blue" | "violet" | "neutral";

export interface SectionHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  /** Kleur van het staafje links. */
  tone?: SectionTone;
  /** Telling of korte toevoeging achter de titel. */
  count?: React.ReactNode;
  /** Uitleg onder de titel. */
  description?: React.ReactNode;
  /** Knoppen of badges rechts. */
  actions?: React.ReactNode;
  icon?: React.ReactNode;
  size?: "sm" | "md";
  /** Lijn onder de kop over de volle breedte. */
  divider?: boolean;
}

/**
 * SectionHeader — compacte kop boven een blok binnen een pagina of kaart.
 * Het gekleurde staafje maakt in één oogopslag duidelijk waar je zit.
 */
export const SectionHeader = React.forwardRef<HTMLDivElement, SectionHeaderProps>(
  function SectionHeader(
    { title, tone = "accent", count, description, actions, icon, size = "md", divider, className, ...rest },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn(
          "[--lui-section-color:var(--accent)] flex items-center gap-[10px] mb-[14px] min-w-0 [.ui-workspace-panel>&]:last:mb-0",
          `${KLASSEN_SECTION_HEADER[String(size)] ?? ""}`,
          `${KLASSEN_SECTION_2[String(tone)] ?? ""}`,
          divider && "pb-[12px] border-b border-solid border-b-border",
          className
        )}
        {...rest}
      >
        <span className="flex-none w-[3px] h-[15px] rounded-full bg-[color:var(--lui-section-color)] [.ui-section-header-sm_&]:h-[12px] [.ui-section-header-sm_&]:w-[2.5px]" aria-hidden="true" />
        {icon && <span className="inline-flex flex-none text-[color:var(--lui-section-color)] [&_svg]:w-[16px] [&_svg]:h-[16px]">{icon}</span>}
        <div className="flex-1 min-w-0">
          <h3 className="text-[13px] font-bold tracking-[.01em] text-text flex items-baseline gap-[6px] min-w-0 [.ui-section-header-sm_&]:text-[11.5px] [.ui-section-header-sm_&]:tracking-[.05em] [.ui-section-header-sm_&]:uppercase">
            {title}
            {count != null && <span className="text-[12px] font-medium text-text-3">· {count}</span>}
          </h3>
          {description && <p className="text-sm text-text-3 mt-[2px] leading-[1.45]">{description}</p>}
        </div>
        {actions && <div className="flex-none flex items-center gap-[8px] ml-auto">{actions}</div>}
      </div>
    );
  }
);
