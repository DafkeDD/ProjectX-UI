"use client";
import * as React from "react";
import { cn } from "./tw";

export interface FieldsetProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "title"> {
  legend?: React.ReactNode;
  /** Uitleg onder de titel. */
  description?: React.ReactNode;
  /** Kader rond de groep in plaats van alleen een kopregel. */
  bordered?: boolean;
  /** Velden naast elkaar in plaats van onder elkaar. */
  row?: boolean;
}

/**
 * Fieldset — groepje bij elkaar horende velden met een gedeelde titel.
 * Gebruikt het echte fieldset-element, dus `disabled` zet alles erin uit.
 */
export const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  { legend, description, bordered, row, className, children, ...rest },
  ref
) {
  return (
    <fieldset
      ref={ref}
      className={cn("ui-fieldset min-w-0 m-0 p-0 border-0 disabled:opacity-[.6]", bordered && "ui-fieldset-bordered p-[16px_18px_18px] border border-solid border-border rounded-md bg-surface", className)}
      {...rest}
    >
      {legend && <legend className="p-0 text-[13.5px] font-[650] text-text [.ui-fieldset-bordered_&]:py-0 [.ui-fieldset-bordered_&]:px-[6px] [.ui-fieldset-bordered_&]:ml-[-6px]">{legend}</legend>}
      {description && <p className="mt-[3px] text-[12.5px] text-text-3 leading-[1.5]">{description}</p>}
      <div className={cn("flex flex-col gap-[12px] mt-[12px] [.ui-fieldset:disabled_&]:pointer-events-none", row && "flex-row flex-wrap items-end [&>*]:[flex:1_1_180px] [&>*]:min-w-0")}>{children}</div>
    </fieldset>
  );
});
