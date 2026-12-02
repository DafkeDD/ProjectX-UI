"use client";
import * as React from "react";
import { cn } from "./tw";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Toont een rood sterretje. */
  required?: boolean;
}

/** Label — bijschrift voor een formulierveld. */
export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required, className, children, ...rest },
  ref
) {
  return (
    <label ref={ref} className={cn("inline-flex items-center gap-[7px] text-[13px] font-semibold text-text leading-[1.3]", className)} {...rest}>
      {children}
      {required && (
        <span className="text-red" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
});
