"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_ENTITY: Record<string, string> = {
  "divider": "pb-[20px] border-b border-solid border-b-border [.ui-entity-sm_&]:pb-[14px]",
  "media": "flex-none",
  "identity": "min-w-[220px] [.ui-entity-sm_&]:min-w-[160px]",
  "title": "text-[25px] font-[650] tracking-[-0.025em] leading-[1.15] text-text [.ui-entity-sm_&]:text-[19px]",
  "suffix": "ml-[8px] text-base font-medium text-text-3 tracking-[0]",
  "meta": "mt-[5px] text-[13px] text-text-3",
  "tags": "flex flex-wrap gap-[7px] max-w-[460px] pt-[3px]",
  "details": "flex flex-col gap-[6px] max-[720px]:flex-row max-[720px]:flex-wrap",
  "detail": "inline-flex items-center gap-[8px] py-[7px] px-[10px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[13px] text-left no-underline cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-surface-hover hover:border-border-strong focus-visible:outline-none focus-visible:shadow-ring",
  "detail-static": "cursor-default hover:bg-surface hover:border-border",
  "detail-icon": "inline-flex text-text-3 [&_svg]:w-[15px] [&_svg]:h-[15px]",
  "actions": "ml-auto flex flex-wrap items-center gap-[10px] max-[720px]:ml-0 max-[720px]:w-full max-[720px]:[&>*]:flex-1 max-[720px]:[&>*]:justify-center",
  "sm": "ui-entity-sm gap-[14px] mb-[16px]",
};

export interface EntityDetail {
  icon?: React.ReactNode;
  label: React.ReactNode;
  /** Maakt van het detail een knop. */
  onClick?: () => void;
  href?: string;
}

export interface EntityHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Avatar, logo of icoontegel links. */
  media?: React.ReactNode;
  title: React.ReactNode;
  /** Lichtere toevoeging achter de titel, bv. "V, 68j". */
  titleSuffix?: React.ReactNode;
  /** Regel onder de titel, bv. geboortedatum en nummers. */
  meta?: React.ReactNode;
  /** Badges of labels. */
  tags?: React.ReactNode;
  /** Contactgegevens of snelle links, rechts van de tags. */
  details?: EntityDetail[];
  /** Knoppen rechts. */
  actions?: React.ReactNode;
  /** Lijn onder de kop. */
  divider?: boolean;
  size?: "sm" | "md";
}

/**
 * EntityHeader — kop van een dossier, klant of patiënt: media, naam, kerngegevens,
 * labels, contactgegevens en acties in één blok dat netjes afbreekt op smalle schermen.
 */
export const EntityHeader = React.forwardRef<HTMLDivElement, EntityHeaderProps>(
  function EntityHeader(
    { media, title, titleSuffix, meta, tags, details, actions, divider = true, size = "md", className, children, ...rest },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-wrap items-start gap-[18px] mb-[20px] min-w-0 max-[720px]:gap-[14px]",
          `${KLASSEN_ENTITY[String(size)] ?? ""}`,
          divider && "pb-[20px] border-b border-solid border-b-border [.ui-entity-sm_&]:pb-[14px]",
          className
        )}
        {...rest}
      >
        {media && <div className="flex-none">{media}</div>}

        <div className="min-w-[220px] [.ui-entity-sm_&]:min-w-[160px]">
          <h1 className="text-[25px] font-[650] tracking-[-0.025em] leading-[1.15] text-text [.ui-entity-sm_&]:text-[19px]">
            {title}
            {titleSuffix && <span className="ml-[8px] text-base font-medium text-text-3 tracking-[0]">{titleSuffix}</span>}
          </h1>
          {meta && <div className="mt-[5px] text-[13px] text-text-3">{meta}</div>}
        </div>

        {tags && <div className="flex flex-wrap gap-[7px] max-w-[460px] pt-[3px]">{tags}</div>}

        {details && details.length > 0 && (
          <div className="flex flex-col gap-[6px] max-[720px]:flex-row max-[720px]:flex-wrap">
            {details.map((detail, index) => {
              const content = (
                <>
                  {detail.icon && <span className="inline-flex text-text-3 [&_svg]:w-[15px] [&_svg]:h-[15px]">{detail.icon}</span>}
                  {detail.label}
                </>
              );
              if (detail.href) {
                return (
                  <a key={index} className="inline-flex items-center gap-[8px] py-[7px] px-[10px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[13px] text-left no-underline cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-surface-hover hover:border-border-strong focus-visible:outline-none focus-visible:shadow-ring" href={detail.href}>
                    {content}
                  </a>
                );
              }
              if (detail.onClick) {
                return (
                  <button key={index} type="button" className="inline-flex items-center gap-[8px] py-[7px] px-[10px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[13px] text-left no-underline cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-surface-hover hover:border-border-strong focus-visible:outline-none focus-visible:shadow-ring" onClick={detail.onClick}>
                    {content}
                  </button>
                );
              }
              return (
                <span key={index} className="inline-flex items-center gap-[8px] py-[7px] px-[10px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[13px] text-left no-underline [transition:background_var(--dur-fast),_border-color_var(--dur-fast)] focus-visible:outline-none focus-visible:shadow-ring cursor-default hover:bg-surface hover:border-border">
                  {content}
                </span>
              );
            })}
          </div>
        )}

        {actions && <div className="ml-auto flex flex-wrap items-center gap-[10px] max-[720px]:ml-0 max-[720px]:w-full max-[720px]:[&>*]:flex-1 max-[720px]:[&>*]:justify-center">{actions}</div>}
        {children}
      </div>
    );
  }
);
