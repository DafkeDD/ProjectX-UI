"use client";
import * as React from "react";
import { variants } from "../lib/variants";
import { Slot, slotChildren } from "../lib/slot";
import { cn } from "./tw";
import { Spinner } from "./spinner";

/*
 * Tailwind-versie van Button: zelfde API als components/button.tsx.
 * Groepen (ButtonGroup) stylen hun knoppen via data-slot="button".
 */
const button = variants({
  base: [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap select-none no-underline",
    "h-[calc(40px*var(--density))] px-4 rounded-sm border border-transparent",
    "text-base font-semibold tracking-[-0.01em] cursor-pointer",
    "transition-[background,border-color,color,box-shadow,transform] duration-[120ms,120ms,120ms,120ms,220ms] ease-pop",
    "can-active:scale-[.97] can-active:duration-[120ms,120ms,120ms,120ms,60ms]",
    "focus-visible:outline-none focus-visible:shadow-ring",
    "disabled:opacity-50 disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:cursor-not-allowed",
    "data-[loading]:cursor-progress",
    "[&_svg]:size-4 [&_svg]:flex-none",
  ],
  variants: {
    variant: {
      primary: "bg-accent text-accent-fg shadow-xs can-hover:bg-accent-hover can-active:bg-accent-active",
      secondary: "bg-surface text-text border-border-strong shadow-xs can-hover:bg-surface-hover can-hover:border-text-3",
      ghost: "bg-transparent text-text-2 can-hover:bg-surface-3 can-hover:text-text",
      danger: "bg-red text-text-inv can-hover:brightness-[.94]",
      "danger-soft": "bg-red-tint text-red border-red-border can-hover:bg-red/14 can-hover:border-red",
      link: "bg-transparent text-accent h-auto p-0 underline-offset-3 can-hover:underline",
    },
    size: {
      sm: "h-[calc(32px*var(--density))] px-[11px] text-[13px] rounded-xs [&_svg]:size-[15px]",
      md: "",
      lg: "h-[calc(46px*var(--density))] px-[22px] text-md rounded-md [&_svg]:size-[18px]",
    },
    block: { true: "w-full", false: "" },
    iconOnly: { true: "px-0 w-[calc(40px*var(--density))]", false: "" },
  },
  compoundVariants: [
    { iconOnly: true, size: "sm", class: "w-[calc(32px*var(--density))]" },
    { iconOnly: true, size: "lg", class: "w-[calc(46px*var(--density))]" },
  ],
  defaultVariants: { variant: "primary", size: "md", block: false, iconOnly: false },
});

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-soft" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Volle breedte. */
  block?: boolean;
  /** Vierkante knop zonder label (icoonknop). Wordt automatisch gezet zonder children. */
  iconOnly?: boolean;
  /** Icoon links van het label. */
  icon?: React.ReactNode;
  /** Icoon rechts van het label. */
  iconRight?: React.ReactNode;
  /** Toont een spinner en blokkeert interactie. */
  loading?: boolean;
  /** Rendert het child-element in plaats van een <button> (bv. een <a> of <Link>). */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant,
    size,
    block,
    iconOnly,
    icon,
    iconRight,
    loading = false,
    asChild = false,
    className,
    children,
    disabled,
    type,
    ...rest
  },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const slot = slotChildren(asChild, children);
  const isIconOnly = iconOnly ?? (!slot.inner && (Boolean(icon) || Boolean(iconRight)));

  return (
    <Comp
      ref={ref}
      data-slot="button"
      type={asChild ? undefined : (type ?? "button")}
      disabled={asChild ? undefined : disabled || loading}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      className={cn(button({ variant, size, block, iconOnly: isIconOnly }), className)}
      {...rest}
    >
      {slot.wrap(
        <>
          {loading ? <Spinner size={size === "lg" ? 18 : size === "sm" ? 14 : 16} /> : icon}
          {slot.inner}
          {!loading && iconRight}
        </>
      )}
    </Comp>
  );
});

/** Groepeert knoppen tot één samengesteld blok. */
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** Knoppen tegen elkaar met gedeelde randen (standaard), of los met tussenruimte. */
  joined?: boolean;
  /** Vult de beschikbare breedte; elke knop wordt even breed. */
  block?: boolean;
  /** Toegankelijk label voor de groep, bijvoorbeeld "Weergave". */
  label?: string;
}

/* Kinderen: knoppen (data-slot=button) en toggles (data-slot=toggle). */
const KIND = "[&>[data-slot=button]]";
const TOGGLE = "[&>[data-slot=toggle]]";

/** ButtonGroup — knoppen die bij elkaar horen, als één blok. Werkt ook met Toggle. */
export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = "horizontal", joined = true, block, label, className, ...rest },
  ref
) {
  const vertical = orientation === "vertical";
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        "inline-flex gap-2",
        `${KIND}:hover:z-[1] ${KIND}:focus-visible:z-[1]`,
        vertical && "flex-col items-stretch",
        block && "flex w-full [&>*]:flex-1",
        joined && "gap-0",
        joined && !vertical && [
          `${KIND}:rounded-none ${KIND}:-ml-px`,
          `${KIND}:first:rounded-l-sm ${KIND}:first:ml-0 ${KIND}:last:rounded-r-sm`,
          `${TOGGLE}:rounded-none ${TOGGLE}:-ml-px ${TOGGLE}:border-border`,
          `${TOGGLE}:first:rounded-l-sm ${TOGGLE}:first:ml-0 ${TOGGLE}:last:rounded-r-sm`,
          `${TOGGLE}:hover:relative ${TOGGLE}:hover:z-[1] ${TOGGLE}:focus-visible:relative ${TOGGLE}:focus-visible:z-[1]`,
          `${TOGGLE}:data-[state=on]:relative ${TOGGLE}:data-[state=on]:z-[1]`,
        ],
        joined && vertical && [
          `${KIND}:rounded-none ${KIND}:-mt-px`,
          `${KIND}:first:rounded-t-sm ${KIND}:first:mt-0 ${KIND}:last:rounded-b-sm`,
        ],
        joined && `${KIND}:only:rounded-sm`,
        className
      )}
      {...rest}
    />
  );
});
