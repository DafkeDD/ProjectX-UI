"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_AUTH: Record<string, string> = {
  "split": "ui-auth-split grid grid-cols-[1fr_1fr] max-[900px]:grid-cols-[1fr]",
  "aside-right": "[&.ui-auth-split]:[direction:rtl] [&.ui-auth-split]:[&>*]:[direction:ltr]",
  "centered": "ui-auth-centered grid place-items-center bg-[color:var(--bg-grad)]",
  "aside": "relative overflow-hidden p-[48px] flex flex-col justify-between text-text-inv bg-[linear-gradient(150deg,_var(--accent-hover)_0%,_var(--accent)_45%,_var(--accent-active)_100%)] max-[900px]:hidden",
  "aside-ink": "bg-[linear-gradient(_150deg,_color-mix(in_srgb,_var(--accent-active)_26%,_var(--text))_0%,_var(--text)_60%,_color-mix(in_srgb,_var(--text)_82%,_#000)_100%_)]",
  "aside-inner": "relative z-[1] flex flex-col gap-[20px] h-full justify-between",
  "deco": "absolute inset-0 opacity-[.5] [background-image:radial-gradient(circle_at_80%_10%,_rgba(255,_255,_255,_.18),_transparent_40%),_radial-gradient(circle_at_10%_90%,_rgba(255,_255,_255,_.10),_transparent_35%)]",
  "grid": "absolute inset-0 opacity-[.12] [background-image:linear-gradient(rgba(255,_255,_255,_.6)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(255,_255,_255,_.6)_1px,_transparent_1px)] [background-size:40px_40px] [-webkit-mask-image:radial-gradient(circle_at_70%_30%,_black,_transparent_70%)] [mask-image:radial-gradient(circle_at_70%_30%,_black,_transparent_70%)]",
  "main": "relative flex items-center justify-center py-[40px] px-[24px] min-w-0 max-[520px]:py-[26px] max-[520px]:px-[18px]",
  "glow": "absolute w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,_color-mix(in_srgb,_var(--accent)_22%,_transparent),_transparent_70%)] top-[-120px] left-[-80px] pointer-events-none [filter:blur(20px)]",
  "glow-two": "top-auto left-auto right-[-110px] bottom-[-140px] bg-[radial-gradient(circle,_color-mix(in_srgb,_var(--violet)_18%,_transparent),_transparent_70%)]",
  "card": "relative z-[1] w-full max-w-[400px] flex flex-col [.ui-auth-centered_&]:bg-surface [.ui-auth-centered_&]:border [.ui-auth-centered_&]:border-solid [.ui-auth-centered_&]:border-border [.ui-auth-centered_&]:rounded-xl [.ui-auth-centered_&]:shadow-lg [.ui-auth-centered_&]:p-[32px] max-[520px]:[.ui-auth-centered_&]:py-[24px] max-[520px]:[.ui-auth-centered_&]:px-[20px]",
  "brand": "flex items-center gap-[11px] mb-[26px]",
  "title": "text-[26px] font-bold tracking-[-0.03em] text-text max-[520px]:text-[22px]",
  "description": "mt-[8px] text-[14.5px] text-text-2 leading-[1.55]",
  "body": "flex flex-col gap-[14px] mt-[24px]",
  "footer": "mt-[22px] pt-[18px] border-t border-solid border-t-border text-[13.5px] text-text-3 text-center",
  "divider": "flex items-center gap-[12px] text-text-3 text-[12.5px] font-semibold before:content-[''] before:flex-1 before:h-[1px] before:bg-border after:content-[''] after:flex-1 after:h-[1px] after:bg-border",
};

const KLASSEN_AUTH_ASIDE_2: Record<string, string> = {
  "right": "[&.ui-auth-split]:[direction:rtl] [&.ui-auth-split]:[&>*]:[direction:ltr]",
  "ink": "bg-[linear-gradient(_150deg,_color-mix(in_srgb,_var(--accent-active)_26%,_var(--text))_0%,_var(--text)_60%,_color-mix(in_srgb,_var(--text)_82%,_#000)_100%_)]",
  "inner": "relative z-[1] flex flex-col gap-[20px] h-full justify-between",
};

const KLASSEN_AUTH_ASIDE_3: Record<string, string> = {
  "right": "[&.ui-auth-split]:[direction:rtl] [&.ui-auth-split]:[&>*]:[direction:ltr]",
  "ink": "bg-[linear-gradient(_150deg,_color-mix(in_srgb,_var(--accent-active)_26%,_var(--text))_0%,_var(--text)_60%,_color-mix(in_srgb,_var(--text)_82%,_#000)_100%_)]",
  "inner": "relative z-[1] flex flex-col gap-[20px] h-full justify-between",
};

export interface AuthLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * "split" zet een gekleurd paneel naast het formulier (verdwijnt op mobiel),
   * "centered" zet de kaart midden op een zachte achtergrond.
   */
  variant?: "split" | "centered";
  /** Inhoud van het zijpaneel bij `split`. */
  aside?: React.ReactNode;
  /** Donker paneel in plaats van het accentverloop. */
  asideTone?: "accent" | "ink";
  /** Zijpaneel links of rechts. */
  asidePosition?: "left" | "right";
}

/**
 * AuthLayout — het frame rond een aanmeldscherm. Split zet een merkpaneel naast
 * het formulier, centered zet de kaart midden op het scherm met een zachte gloed.
 */
export const AuthLayout = React.forwardRef<HTMLDivElement, AuthLayoutProps>(function AuthLayout(
  { variant = "split", aside, asideTone = "accent", asidePosition = "left", className, children, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("min-h-[100vh] bg-bg", `${KLASSEN_AUTH[String(variant)] ?? ""}`, `${KLASSEN_AUTH_ASIDE_2[String(asidePosition)] ?? ""}`, className)}
      {...rest}
    >
      {variant === "split" && aside && (
        <aside className={cn("relative overflow-hidden p-[48px] flex flex-col justify-between text-text-inv bg-[linear-gradient(150deg,_var(--accent-hover)_0%,_var(--accent)_45%,_var(--accent-active)_100%)] max-[900px]:hidden", `${KLASSEN_AUTH_ASIDE_3[String(asideTone)] ?? ""}`)}>
          <span className="absolute inset-0 opacity-[.5] [background-image:radial-gradient(circle_at_80%_10%,_rgba(255,_255,_255,_.18),_transparent_40%),_radial-gradient(circle_at_10%_90%,_rgba(255,_255,_255,_.10),_transparent_35%)]" aria-hidden="true" />
          <span className="absolute inset-0 opacity-[.12] [background-image:linear-gradient(rgba(255,_255,_255,_.6)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(255,_255,_255,_.6)_1px,_transparent_1px)] [background-size:40px_40px] [-webkit-mask-image:radial-gradient(circle_at_70%_30%,_black,_transparent_70%)] [mask-image:radial-gradient(circle_at_70%_30%,_black,_transparent_70%)]" aria-hidden="true" />
          <div className="relative z-[1] flex flex-col gap-[20px] h-full justify-between">{aside}</div>
        </aside>
      )}

      <main className="relative flex items-center justify-center py-[40px] px-[24px] min-w-0 max-[520px]:py-[26px] max-[520px]:px-[18px]">
        {variant === "centered" && (
          <>
            <span className="absolute w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,_color-mix(in_srgb,_var(--accent)_22%,_transparent),_transparent_70%)] top-[-120px] left-[-80px] pointer-events-none [filter:blur(20px)]" aria-hidden="true" />
            <span className="absolute w-[460px] h-[460px] rounded-full pointer-events-none [filter:blur(20px)] top-auto left-auto right-[-110px] bottom-[-140px] bg-[radial-gradient(circle,_color-mix(in_srgb,_var(--violet)_18%,_transparent),_transparent_70%)]" aria-hidden="true" />
          </>
        )}
        {children}
      </main>
    </div>
  );
});

export interface AuthCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Merknaam en logo bovenaan. */
  brand?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Inhoud onder de kaart, bv. "Nog geen account?". */
  footer?: React.ReactNode;
  /** Rendert een <form> in plaats van een <div>. */
  as?: "div" | "form";
}

/** AuthCard — de kaart met titel, formulier en voettekst. */
export const AuthCard = React.forwardRef<HTMLElement, AuthCardProps>(function AuthCard(
  { brand, title, description, footer, as = "form", className, children, ...rest },
  ref
) {
  const Comp = as as React.ElementType;

  return (
    <Comp ref={ref} className={cn("relative z-[1] w-full max-w-[400px] flex flex-col [.ui-auth-centered_&]:bg-surface [.ui-auth-centered_&]:border [.ui-auth-centered_&]:border-solid [.ui-auth-centered_&]:border-border [.ui-auth-centered_&]:rounded-xl [.ui-auth-centered_&]:shadow-lg [.ui-auth-centered_&]:p-[32px] max-[520px]:[.ui-auth-centered_&]:py-[24px] max-[520px]:[.ui-auth-centered_&]:px-[20px]", className)} {...rest}>
      {brand && <div className="flex items-center gap-[11px] mb-[26px]">{brand}</div>}
      <h1 className="text-[26px] font-bold tracking-[-0.03em] text-text max-[520px]:text-[22px]">{title}</h1>
      {description && <p className="mt-[8px] text-[14.5px] text-text-2 leading-[1.55]">{description}</p>}
      <div className="flex flex-col gap-[14px] mt-[24px]">{children}</div>
      {footer && <div className="mt-[22px] pt-[18px] border-t border-solid border-t-border text-[13.5px] text-text-3 text-center">{footer}</div>}
    </Comp>
  );
});

export interface AuthDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** AuthDivider — "of met e-mail"-scheiding tussen SSO en formulier. */
export const AuthDivider = React.forwardRef<HTMLDivElement, AuthDividerProps>(function AuthDivider(
  { className, children = "of", ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex items-center gap-[12px] text-text-3 text-[12.5px] font-semibold before:content-[''] before:flex-1 before:h-[1px] before:bg-border after:content-[''] after:flex-1 after:h-[1px] after:bg-border", className)} {...rest}>
      <span>{children}</span>
    </div>
  );
});

export interface SsoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Logo of icoon links. */
  icon?: React.ReactNode;
  label: React.ReactNode;
  /** Kleine regel onder het label. */
  description?: React.ReactNode;
  /** Toont een spinner en blokkeert de knop. */
  loading?: boolean;
  loadingLabel?: React.ReactNode;
  /** Merkkleur van de aanbieder, bv. de itsme®-oranje. */
  color?: string;
}

/** SsoButton — brede knop voor eID, itsme® of een andere aanbieder. */
export const SsoButton = React.forwardRef<HTMLButtonElement, SsoButtonProps>(function SsoButton(
  { icon, label, description, loading, loadingLabel = "Aanmelden…", color, className, style, disabled, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      data-loading={loading ? "" : undefined}
      className={cn("ui-sso [--lui-sso-color:var(--accent)] flex items-center gap-[13px] w-full p-[calc(12px_*_var(--density))_15px] bg-surface border border-solid border-border-strong rounded-md cursor-pointer text-left text-text [transition:border-color_var(--dur-fast),_background_var(--dur-fast),_box-shadow_var(--dur-fast)] [&:hover:not(:disabled)]:border-[color:var(--lui-sso-color)] [&:hover:not(:disabled)]:bg-surface-hover [&:hover:not(:disabled)]:shadow-xs focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.6] disabled:cursor-not-allowed", className)}
      style={color ? ({ ["--lui-sso-color" as string]: color, ...style } as React.CSSProperties) : style}
      {...rest}
    >
      <span className="grid place-items-center flex-none w-[36px] h-[36px] rounded-sm bg-[color:color-mix(in_srgb,_var(--lui-sso-color)_14%,_transparent)] text-[color:var(--lui-sso-color)] [&_svg]:w-[19px] [&_svg]:h-[19px]">
        {loading ? <Icon name="loader" size={18} className="[animation:lui-spin_1s_linear_infinite]" /> : icon}
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-[1px]">
        <span className="text-[14px] font-[650] text-text">{loading ? loadingLabel : label}</span>
        {description && !loading && <span className="text-[12px] text-text-3">{description}</span>}
      </span>
      {!loading && <Icon name="chevronRight" size={17} className="flex-none text-text-3 [transition:transform_var(--dur-fast)] [.ui-sso:hover:not(:disabled)_&]:[transform:translateX(2px)] [.ui-sso:hover:not(:disabled)_&]:text-[color:var(--lui-sso-color)]" />}
    </button>
  );
});
