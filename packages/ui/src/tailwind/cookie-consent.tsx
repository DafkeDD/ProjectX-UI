"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Switch } from "./switch";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_COOKIES: Record<string, string> = {
  "backdrop": "ui-cookies-backdrop fixed inset-0 z-[var(--z-overlay)] grid [place-items:end_center] p-[16px] bg-[color:rgba(2,_6,_23,_.45)]",
  "bottom": "[inset-inline:0] bottom-[16px] mx-auto",
  "bottom-left": "start-[16px] bottom-[16px]",
  "bottom-right": "end-[16px] bottom-[16px]",
  "center": "[inset-inline:0] top-[50%] mx-auto [transform:translateY(-50%)] [animation-name:lui-cookies-in-center]",
  "head": "flex items-start gap-[12px]",
  "icon": "grid place-items-center flex-none w-[32px] h-[32px] rounded-sm bg-[color:color-mix(in_oklab,_var(--accent)_13%,_transparent)] text-accent",
  "text": "grid gap-[4px]",
  "title": "m-0 text-md font-[650] text-text",
  "desc": "m-0 text-[13px] leading-[1.6] text-text-3",
  "policy": "text-accent [text-decoration:underline] [text-underline-offset:2px]",
  "list": "grid gap-[2px] m-0 p-[4px] list-none max-h-[44vh] overflow-y-auto rounded-sm bg-surface-2",
  "item": "ui-cookies-item flex items-start justify-between gap-[14px] py-[10px] px-[10px] [.ui-cookies-item+&]:border-t [.ui-cookies-item+&]:border-solid [.ui-cookies-item+&]:border-t-border",
  "item-text": "grid gap-[2px] min-w-0",
  "item-label": "text-sm font-semibold text-text",
  "item-desc": "text-[12.5px] leading-[1.5] text-text-3",
  "actions": "flex items-center gap-[8px] flex-wrap",
  "spacer": "flex-1",
  "btn": "h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring",
};

export interface CookieCategory {
  /** Sleutel in het toestemmingsobject, bv. "statistieken". */
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Altijd aan en niet uit te zetten (functioneel noodzakelijk). */
  required?: boolean;
  /** Stand bij de eerste keer openen van de instellingen. */
  defaultEnabled?: boolean;
}

export type CookieConsentValue = Record<string, boolean>;

export interface CookieConsentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onChange"> {
  /** De categorieën; de eerste is meestal de noodzakelijke. */
  categories?: CookieCategory[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Link naar je cookiebeleid. */
  policyHref?: string;
  policyLabel?: React.ReactNode;
  acceptLabel?: string;
  rejectLabel?: string;
  settingsLabel?: string;
  saveLabel?: string;
  /** Aangeroepen met de keuze van de bezoeker. */
  onDecision?: (value: CookieConsentValue) => void;
  /** Sleutel in localStorage; leeg laten zet het bewaren uit. */
  storageKey?: string | null;
  /** Hoe lang de keuze meegaat, in dagen. */
  expiresInDays?: number;
  /** Zichtbaarheid zelf sturen in plaats van via de opslag. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  position?: "bottom" | "bottom-left" | "bottom-right" | "center";
  /** Scherm erachter afdekken, zodat er eerst gekozen moet worden. */
  blocking?: boolean;
}

export const DEFAULT_COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: "noodzakelijk",
    label: "Noodzakelijk",
    description: "Nodig om de site te laten werken: inloggen, taalkeuze, winkelmandje.",
    required: true,
  },
  {
    id: "voorkeuren",
    label: "Voorkeuren",
    description: "Onthoudt instellingen zoals je thema of je regio.",
  },
  {
    id: "statistieken",
    label: "Statistieken",
    description: "Anonieme cijfers over welke pagina's bezocht worden.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Advertenties afstemmen op je interesses, ook op andere sites.",
  },
];

interface BewaardeKeuze {
  value: CookieConsentValue;
  at: number;
}

/** Leest een eerdere keuze; verlopen of onleesbaar telt als geen keuze. */
export function readConsent(
  storageKey: string,
  expiresInDays = 180
): CookieConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const ruw = window.localStorage.getItem(storageKey);
    if (!ruw) return null;
    const bewaard = JSON.parse(ruw) as BewaardeKeuze;
    if (!bewaard?.value || typeof bewaard.at !== "number") return null;
    if (Date.now() - bewaard.at > expiresInDays * 86400000) return null;
    return bewaard.value;
  } catch {
    return null;
  }
}

/**
 * CookieConsent — toestemmingsbalk met categorieën, zoals de GDPR ze verlangt:
 * weigeren is even makkelijk als aanvaarden, en niets staat vooraf aan behalve
 * wat echt noodzakelijk is.
 */
export const CookieConsent = React.forwardRef<HTMLDivElement, CookieConsentProps>(
  function CookieConsent(
    {
      categories = DEFAULT_COOKIE_CATEGORIES,
      title = "Cookies op deze site",
      description = "We gebruiken cookies om de site te laten werken. Met je toestemming meten we ook het gebruik. Je keuze kan je later aanpassen.",
      policyHref,
      policyLabel = "Cookiebeleid",
      acceptLabel = "Alles aanvaarden",
      rejectLabel = "Alleen noodzakelijke",
      settingsLabel = "Instellingen",
      saveLabel = "Keuze bewaren",
      onDecision,
      storageKey = "lui-cookie-consent",
      expiresInDays = 180,
      open,
      onOpenChange,
      position = "bottom",
      blocking,
      className,
      ...rest
    },
    ref
  ) {
    /* Server en eerste render tonen niets: anders flitst de balk bij iemand
       die allang gekozen heeft. */
    const [zichtbaar, setZichtbaar] = React.useState(false);
    const [details, setDetails] = React.useState(false);

    React.useEffect(() => {
      if (open !== undefined) return;
      if (!storageKey) {
        setZichtbaar(true);
        return;
      }
      setZichtbaar(readConsent(storageKey, expiresInDays) === null);
    }, [open, storageKey, expiresInDays]);

    const toont = open ?? zichtbaar;

    const [keuze, setKeuze] = React.useState<CookieConsentValue>(() =>
      Object.fromEntries(
        categories.map((categorie) => [categorie.id, Boolean(categorie.required || categorie.defaultEnabled)])
      )
    );

    const sluit = (waarde: CookieConsentValue) => {
      if (storageKey) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify({ value: waarde, at: Date.now() }));
        } catch {
          /* Privémodus of geblokkeerde opslag: de keuze geldt dan alleen nu. */
        }
      }
      onDecision?.(waarde);
      if (open === undefined) setZichtbaar(false);
      onOpenChange?.(false);
    };

    const alles = () => sluit(Object.fromEntries(categories.map((c) => [c.id, true])));
    const geen = () => sluit(Object.fromEntries(categories.map((c) => [c.id, Boolean(c.required)])));

    if (!toont) return null;

    const paneel = (
      <div
        ref={ref}
        className={cn("[.ui-cookies-backdrop_&]:static [.ui-cookies-backdrop_&]:[animation:none] fixed z-[var(--z-overlay)] grid gap-[14px] w-[min(560px,_calc(100vw_-_32px))] p-[16px] border border-solid border-border rounded-md bg-surface shadow-xl [animation:lui-cookies-in_var(--dur)_var(--ease-out)] motion-reduce:[animation:none]", `${KLASSEN_COOKIES[String(position)] ?? ""}`, className)}
        role="dialog"
        aria-modal={blocking || undefined}
        aria-label={typeof title === "string" ? title : "Cookies"}
        {...rest}
      >
        <div className="flex items-start gap-[12px]">
          <span className="grid place-items-center flex-none w-[32px] h-[32px] rounded-sm bg-[color:color-mix(in_oklab,_var(--accent)_13%,_transparent)] text-accent">
            <Icon name="shield" size={17} />
          </span>
          <div className="grid gap-[4px]">
            <p className="m-0 text-md font-[650] text-text">{title}</p>
            <p className="m-0 text-[13px] leading-[1.6] text-text-3">
              {description}
              {policyHref && (
                <>
                  {" "}
                  <a href={policyHref} className="text-accent [text-decoration:underline] [text-underline-offset:2px]">
                    {policyLabel}
                  </a>
                </>
              )}
            </p>
          </div>
        </div>

        {details && (
          <ul className="grid gap-[2px] m-0 p-[4px] list-none max-h-[44vh] overflow-y-auto rounded-sm bg-surface-2">
            {categories.map((categorie) => (
              <li className="ui-cookies-item flex items-start justify-between gap-[14px] py-[10px] px-[10px] [.ui-cookies-item+&]:border-t [.ui-cookies-item+&]:border-solid [.ui-cookies-item+&]:border-t-border" key={categorie.id}>
                <div className="grid gap-[2px] min-w-0">
                  <span className="text-sm font-semibold text-text">{categorie.label}</span>
                  {categorie.description && (
                    <span className="text-[12.5px] leading-[1.5] text-text-3">{categorie.description}</span>
                  )}
                </div>
                <Switch
                  checked={categorie.required ? true : Boolean(keuze[categorie.id])}
                  disabled={categorie.required}
                  onCheckedChange={(aan) => setKeuze((vorige) => ({ ...vorige, [categorie.id]: aan }))}
                  aria-label={typeof categorie.label === "string" ? categorie.label : categorie.id}
                />
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-[8px] flex-wrap">
          <button
            type="button"
            className="h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring"
            data-ghost=""
            onClick={() => setDetails(!details)}
            aria-expanded={details}
          >
            {settingsLabel}
          </button>
          <span className="flex-1" />
          {details ? (
            <>
              <button type="button" className="h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" onClick={geen}>
                {rejectLabel}
              </button>
              <button type="button" className="h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" data-primary="" onClick={() => sluit(keuze)}>
                {saveLabel}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" onClick={geen}>
                {rejectLabel}
              </button>
              <button type="button" className="h-[34px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text data-[ghost]:border-transparent data-[ghost]:bg-transparent [&[data-ghost]:hover]:bg-surface-2 data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover]:bg-accent-hover [&[data-primary]:hover]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring" data-primary="" onClick={alles}>
                {acceptLabel}
              </button>
            </>
          )}
        </div>
      </div>
    );

    if (!blocking) return paneel;
    return (
      <div className="ui-cookies-backdrop fixed inset-0 z-[var(--z-overlay)] grid [place-items:end_center] p-[16px] bg-[color:rgba(2,_6,_23,_.45)]">
        {paneel}
      </div>
    );
  }
);
