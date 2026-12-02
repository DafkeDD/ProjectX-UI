"use client";
import * as React from "react";
import { cn } from "./tw";
import { useFieldProps } from "./field";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_INPUT: Record<string, string> = {
  "invalid": "border-red focus:border-red focus:shadow-ring-red",
  "sm": "h-[calc(34px_*_var(--density))] py-0 px-[10px] text-[13px] rounded-xs",
  "lg": "h-[calc(48px_*_var(--density))] py-0 px-[15px] text-md rounded-md",
  "wrap": "ui-input-wrap relative flex items-stretch w-full",
  "affix": "absolute top-0 bottom-0 flex items-center text-text-3 pointer-events-none text-[13px] [&_svg]:w-[16px] [&_svg]:h-[16px]",
  "prefix": "left-[12px]",
  "suffix": "right-[12px] pointer-events-auto",
  "has-prefix": "pl-[36px]",
  "has-suffix": "pr-[36px]",
  "addon": "ui-input-addon [.ui-input-wrap_&]:inline-flex [.ui-input-wrap_&]:items-center [.ui-input-wrap_&]:py-0 [.ui-input-wrap_&]:px-[12px] [.ui-input-wrap_&]:bg-surface-3 [.ui-input-wrap_&]:border [.ui-input-wrap_&]:border-solid [.ui-input-wrap_&]:border-border-strong [.ui-input-wrap_&]:border-l-0 [.ui-input-wrap_&]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [.ui-input-wrap_&]:text-text-3 [.ui-input-wrap_&]:text-[13px] [.ui-input-wrap_&]:font-mono [.ui-input-wrap_&]:whitespace-nowrap [.ui-input-wrap-invalid_&]:border-red",
  "wrap-sm": "ui-input-wrap-sm",
  "wrap-lg": "ui-input-wrap-lg",
  "wrap-invalid": "ui-input-wrap-invalid",
};

const KLASSEN_INPUT_WRAP_2: Record<string, string> = {
  "sm": "ui-input-wrap-sm",
  "lg": "ui-input-wrap-lg",
  "invalid": "ui-input-wrap-invalid",
};

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  size?: "sm" | "md" | "lg";
  /** Icoon of tekst links in het veld. */
  prefix?: React.ReactNode;
  /** Icoon of knop rechts in het veld. */
  suffix?: React.ReactNode;
  /** Vaste tekst tegen het veld aan, bv. ".dafke.be". */
  addon?: React.ReactNode;
  invalid?: boolean;
}

/** Input — tekstveld met optionele iconen, addon en foutstatus. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", prefix, suffix, addon, invalid, className, ...props },
  ref
) {
  const merged = useFieldProps(props as Parameters<typeof useFieldProps>[0]) as InputProps;
  const { invalid: isInvalid, ...rest } = { ...merged, invalid: invalid ?? (merged as InputProps).invalid };

  const input = (
    <input
      ref={ref}
      className={cn(
        "[.ui-inputgroup>.ui-input-wrap>&]:rounded-none! [.ui-inputgroup>:first-child>&]:[border-start-start-radius:var(--r-sm)]! [.ui-inputgroup>:first-child>&]:[border-end-start-radius:var(--r-sm)]! [.ui-inputgroup>:last-child>&]:[border-start-end-radius:var(--r-sm)]! [.ui-inputgroup>:last-child>&]:[border-end-end-radius:var(--r-sm)]! [.ui-inputgroup[data-size='sm']>:first-child>&]:[border-start-start-radius:var(--r-xs)]! [.ui-inputgroup[data-size='sm']>:first-child>&]:[border-end-start-radius:var(--r-xs)]! [.ui-inputgroup[data-size='sm']>:last-child>&]:[border-start-end-radius:var(--r-xs)]! [.ui-inputgroup[data-size='sm']>:last-child>&]:[border-end-end-radius:var(--r-xs)]! [.ui-inputgroup[data-size='lg']>:first-child>&]:[border-start-start-radius:var(--r-md)]! [.ui-inputgroup[data-size='lg']>:first-child>&]:[border-end-start-radius:var(--r-md)]! [.ui-inputgroup[data-size='lg']>:last-child>&]:[border-start-end-radius:var(--r-md)]! [.ui-inputgroup[data-size='lg']>:last-child>&]:[border-end-end-radius:var(--r-md)]! [.ui-inputgroup>&]:flex-1 [.ui-inputgroup>&]:min-w-0 w-full h-[calc(42px_*_var(--density))] py-0 px-[13px] bg-surface text-text border border-solid border-border-strong rounded-sm text-base outline-none [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast),_background_var(--dur-fast)] placeholder:text-text-3 [&:hover:not(:disabled):not(:focus)]:border-text-3 focus:border-accent focus:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed [.ui-input-wrap_&]:rounded-sm [.ui-input-wrap-sm_&]:rounded-xs [.ui-input-wrap-lg_&]:rounded-md [.ui-input-wrap:has(.ui-input-addon)_&]:rounded-[var(--r-sm)_0_0_var(--r-sm)]",
        `${KLASSEN_INPUT[String(size)] ?? ""}`,
        prefix && "pl-[36px]",
        suffix && "pr-[36px]",
        isInvalid && "border-red focus:border-red focus:shadow-ring-red",
        !prefix && !suffix && !addon && className
      )}
      aria-invalid={isInvalid || undefined}
      {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
    />
  );

  if (!prefix && !suffix && !addon) return input;

  return (
    <div
      className={cn(
        "ui-input-wrap relative flex items-stretch w-full",
        `${KLASSEN_INPUT_WRAP_2[String(size)] ?? ""}`,
        isInvalid && "ui-input-wrap-invalid",
        className
      )}
    >
      {prefix && <span className="absolute top-0 bottom-0 flex items-center text-text-3 pointer-events-none text-[13px] [&_svg]:w-[16px] [&_svg]:h-[16px] left-[12px]">{prefix}</span>}
      {input}
      {suffix && <span className="absolute top-0 bottom-0 flex items-center text-text-3 text-[13px] [&_svg]:w-[16px] [&_svg]:h-[16px] right-[12px] pointer-events-auto">{suffix}</span>}
      {addon && <span className="ui-input-addon [.ui-input-wrap_&]:inline-flex [.ui-input-wrap_&]:items-center [.ui-input-wrap_&]:py-0 [.ui-input-wrap_&]:px-[12px] [.ui-input-wrap_&]:bg-surface-3 [.ui-input-wrap_&]:border [.ui-input-wrap_&]:border-solid [.ui-input-wrap_&]:border-border-strong [.ui-input-wrap_&]:border-l-0 [.ui-input-wrap_&]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [.ui-input-wrap_&]:text-text-3 [.ui-input-wrap_&]:text-[13px] [.ui-input-wrap_&]:font-mono [.ui-input-wrap_&]:whitespace-nowrap [.ui-input-wrap-invalid_&]:border-red">{addon}</span>}
    </div>
  );
});
