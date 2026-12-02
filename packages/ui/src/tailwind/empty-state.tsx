"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_EMPTY: Record<string, string> = {
  "sm": "ui-empty-sm py-[30px] px-[18px]",
  "icon": "grid place-items-center w-[56px] h-[56px] rounded-lg bg-surface-2 border border-solid border-border text-text-3 mb-[6px] [&_svg]:w-[24px] [&_svg]:h-[24px] [.ui-empty-sm_&]:w-[44px] [.ui-empty-sm_&]:h-[44px] relative [&_svg]:[animation:lui-float_3.2s_var(--ease)_0.6s_infinite] after:content-[''] after:absolute after:inset-[-1px] after:rounded-[inherit] after:border after:border-dashed after:border-border-strong after:opacity-[0] after:[animation:lui-empty-halo_3.2s_var(--ease)_.6s_infinite]",
  "title": "text-lg font-[650] tracking-[-0.02em] text-text [.ui-empty-sm_&]:text-[14.5px]",
  "description": "text-[13.5px] text-text-3 max-w-[380px] leading-[1.55]",
  "action": "flex gap-[10px] mt-[10px] flex-wrap justify-center",
};

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Knoppen onderaan. */
  action?: React.ReactNode;
  size?: "sm" | "md";
}

/** EmptyState — lege lijst, geen resultaten, nog niets ingesteld. */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { icon, title, description, action, size = "md", className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex flex-col items-center text-center gap-[8px] py-[52px] px-[24px] [&>*]:[animation:lui-rise_.45s_var(--ease-out)_backwards] [&>:nth-child(2)]:[animation-delay:70ms] [&>:nth-child(3)]:[animation-delay:140ms] [&>:nth-child(n+4)]:[animation-delay:210ms]", `${KLASSEN_EMPTY[String(size)] ?? ""}`, className)} {...rest}>
      {icon && <div className="grid place-items-center w-[56px] h-[56px] rounded-lg bg-surface-2 border border-solid border-border text-text-3 mb-[6px] [&_svg]:w-[24px] [&_svg]:h-[24px] [.ui-empty-sm_&]:w-[44px] [.ui-empty-sm_&]:h-[44px] relative [&_svg]:[animation:lui-float_3.2s_var(--ease)_0.6s_infinite] after:content-[''] after:absolute after:inset-[-1px] after:rounded-[inherit] after:border after:border-dashed after:border-border-strong after:opacity-[0] after:[animation:lui-empty-halo_3.2s_var(--ease)_.6s_infinite]">{icon}</div>}
      <div className="text-lg font-[650] tracking-[-0.02em] text-text [.ui-empty-sm_&]:text-[14.5px]">{title}</div>
      {description && <p className="text-[13.5px] text-text-3 max-w-[380px] leading-[1.55]">{description}</p>}
      {children}
      {action && <div className="flex gap-[10px] mt-[10px] flex-wrap justify-center">{action}</div>}
    </div>
  );
});
