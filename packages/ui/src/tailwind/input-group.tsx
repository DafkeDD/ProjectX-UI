"use client";
import * as React from "react";
import { cn } from "./tw";

export interface InputGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maat van de gekoppelde onderdelen. */
  size?: "sm" | "md" | "lg";
  /** Onder elkaar in plaats van naast elkaar. */
  vertical?: boolean;
  /** Volle breedte. */
  block?: boolean;
  /** Rode rand rond de hele groep. */
  invalid?: boolean;
}

export interface InputGroupTextProps extends React.HTMLAttributes<HTMLSpanElement> {}

/**
 * InputGroup — plakt velden, selects, knoppen en vaste teksten aan elkaar tot
 * één controle: de ronde hoeken blijven alleen aan de buitenkant staan en de
 * randen ertussen vallen weg.
 */
export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(function InputGroup(
  { size = "md", vertical, block, invalid, className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      role="group"
      data-size={size}
      data-vertical={vertical ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn("ui-inputgroup inline-flex items-stretch data-[vertical]:flex-col [&>*]:rounded-none! [&>:first-child]:[border-start-start-radius:var(--r-sm)]! [&>:first-child]:[border-end-start-radius:var(--r-sm)]! [&>:last-child]:[border-start-end-radius:var(--r-sm)]! [&>:last-child]:[border-end-end-radius:var(--r-sm)]! data-[size=sm]:[&>:first-child]:[border-start-start-radius:var(--r-xs)]! data-[size=sm]:[&>:first-child]:[border-end-start-radius:var(--r-xs)]! data-[size=sm]:[&>:last-child]:[border-start-end-radius:var(--r-xs)]! data-[size=sm]:[&>:last-child]:[border-end-end-radius:var(--r-xs)]! data-[size=lg]:[&>:first-child]:[border-start-start-radius:var(--r-md)]! data-[size=lg]:[&>:first-child]:[border-end-start-radius:var(--r-md)]! data-[size=lg]:[&>:last-child]:[border-start-end-radius:var(--r-md)]! data-[size=lg]:[&>:last-child]:[border-end-end-radius:var(--r-md)]! data-[vertical]:[&>:first-child]:rounded-[var(--r-sm)_var(--r-sm)_0_0]! data-[vertical]:[&>:last-child]:rounded-[0_0_var(--r-sm)_var(--r-sm)]! [&>*+*]:ms-[-1px] data-[vertical]:[&>*+*]:ms-0 data-[vertical]:[&>*+*]:[margin-block-start:-1px] [&>*:focus-within]:relative [&>*:focus-within]:z-[1] [&>*:focus]:relative [&>*:focus]:z-[1] [&>*:hover]:relative [&>*:hover]:z-[1] data-[invalid]:[&>*]:border-red!", block && "flex w-full", className)}
      {...rest}
    />
  );
});

/** Vaste tekst of icoon binnen de groep, bv. "https://" of "€". */
export const InputGroupText = React.forwardRef<HTMLSpanElement, InputGroupTextProps>(
  function InputGroupText({ className, ...rest }, ref) {
    return <span ref={ref} className={cn("inline-flex items-center gap-[6px] flex-none py-0 px-[12px] border border-solid border-border-strong bg-surface-2 text-text-2 text-sm whitespace-nowrap", className)} {...rest} />;
  }
);
