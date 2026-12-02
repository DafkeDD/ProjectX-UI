"use client";
import * as React from "react";
import { cn } from "./tw";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Hover-effect + cursor pointer (voor klikbare kaarten). */
  interactive?: boolean;
  /** Verwijdert de standaard binnenmarge (bv. als er een tabel in staat). */
  flush?: boolean;
}

/** Card — basiscontainer met surface, rand en schaduw. (Tailwind-versie) */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { interactive, flush, className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      data-slot="card"
      data-flush={flush ? "" : undefined}
      className={cn(
        "group/card flex min-w-0 flex-col rounded-lg border border-border bg-surface shadow-sm",
        interactive && [
          "cursor-pointer transition-[border-color,box-shadow,transform] duration-180",
          "hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md",
          "focus-visible:outline-none focus-visible:shadow-ring",
        ],
        className
      )}
      {...rest}
    />
  );
});

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardHeader({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        data-slot="card-header"
        className={cn("flex items-start gap-3.5 px-[22px] pt-5 [&>:first-child]:min-w-0 [&>:first-child]:flex-1", className)}
        {...rest}
      />
    );
  }
);

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function CardTitle({ className, ...rest }, ref) {
    return (
      <h3
        ref={ref}
        data-slot="card-title"
        className={cn("text-lg font-[650] tracking-[-0.02em] text-text", className)}
        {...rest}
      />
    );
  }
);

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...rest }, ref) {
  return (
    <p
      ref={ref}
      data-slot="card-description"
      className={cn("mt-1 text-[13.5px] leading-normal text-text-3", className)}
      {...rest}
    />
  );
});

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardContent({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        data-slot="card-content"
        className={cn(
          "min-w-0 flex-1 px-[22px] py-[calc(18px*var(--density))]",
          "[[data-slot=card-header]+&]:pt-4",
          "group-data-[flush]/card:p-0",
          className
        )}
        {...rest}
      />
    );
  }
);

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...rest }, ref) {
    return (
      <div
        ref={ref}
        data-slot="card-footer"
        className={cn("mt-auto flex items-center gap-2.5 px-[22px] pb-5", className)}
        {...rest}
      />
    );
  }
);

/** Actiezone rechtsboven in een CardHeader. */
export const CardAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function CardAction({ className, ...rest }, ref) {
    return <div ref={ref} data-slot="card-action" className={cn("flex flex-none items-center gap-2", className)} {...rest} />;
  }
);
