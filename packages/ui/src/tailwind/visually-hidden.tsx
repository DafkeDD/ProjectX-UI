"use client";
import * as React from "react";
import { cn } from "./tw";

export interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLElement> {
  /** Eigen element, standaard een span. */
  as?: React.ElementType;
}

export interface SkipLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Id van het element waar de link naartoe springt, zonder hekje. */
  targetId?: string;
  children?: React.ReactNode;
}

/**
 * VisuallyHidden — tekst die je niet ziet maar een schermlezer wel voorleest.
 * Voor labels bij icoonknoppen, statusmeldingen en tabelkoppen.
 */
export const VisuallyHidden = React.forwardRef<HTMLElement, VisuallyHiddenProps>(
  function VisuallyHidden({ as: Comp = "span", className, ...rest }, ref) {
    return <Comp ref={ref} className={cn("absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0", className)} {...rest} />;
  }
);

/**
 * SkipLink — de eerste link op de pagina: onzichtbaar tot je tabt, en dan
 * springt hij over de navigatie heen naar de inhoud.
 */
export const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink(
  { targetId = "inhoud", children = "Naar de inhoud", className, ...rest },
  ref
) {
  return (
    <a ref={ref} href={`#${targetId}`} className={cn("absolute start-[12px] top-[12px] z-[var(--z-toast)] w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap rounded-sm bg-accent text-accent-fg text-base font-[650] no-underline focus:inline-flex focus:items-center focus:w-auto focus:h-[calc(40px_*_var(--density))] focus:py-0 focus:px-[16px] focus:m-0 focus:overflow-visible focus:[clip:auto] focus:[clip-path:none] focus:shadow-lg focus-visible:outline-none focus-visible:shadow-[var(--sh-lg),_var(--ring)]", className)} {...rest}>
      {children}
    </a>
  );
});
