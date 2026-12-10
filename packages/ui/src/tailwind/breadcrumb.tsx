"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";
import { Icon } from "../icons/icon";

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  separator?: React.ReactNode;
}

/** Breadcrumb — kruimelpad met scheidingstekens. */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { separator, className, children, ...rest },
  ref
) {
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <nav ref={ref} aria-label="Kruimelpad" className={cn("min-w-0", className)} {...rest}>
      <ol className="flex items-center flex-wrap gap-0 list-none m-0 p-0">
        {items.map((item, index) => (
          <li className="inline-flex items-center" key={index}>
            {item}
            {index < items.length - 1 && (
              <span className="inline-flex text-text-3 my-0 mx-[7px] opacity-[.7]" aria-hidden="true">
                {separator ?? <Icon name="chevronRight" size={14} />}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
});

export interface BreadcrumbItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Laatste item: geen link, sterker gekleurd. */
  current?: boolean;
  asChild?: boolean;
  icon?: React.ReactNode;
}

export const BreadcrumbItem = React.forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ current, asChild, icon, className, children, ...rest }, ref) {
    if (current) {
      return (
        <span className={cn("inline-flex items-center gap-[6px] text-[13px] text-text-3 no-underline [transition:color_var(--dur-fast)] rounded-xs [&_svg]:w-[14px] [&_svg]:h-[14px] [a&:hover]:text-text focus-visible:outline-none focus-visible:shadow-ring", "text-text font-semibold", className)} aria-current="page">
          {icon}
          {children}
        </span>
      );
    }
    const Comp = (asChild ? Slot : "a") as React.ElementType;
    const slot = slotChildren(asChild, children);
    return (
      <Comp ref={ref} className={cn("inline-flex items-center gap-[6px] text-[13px] text-text-3 no-underline [transition:color_var(--dur-fast)] rounded-xs [&_svg]:w-[14px] [&_svg]:h-[14px] [a&:hover]:text-text focus-visible:outline-none focus-visible:shadow-ring", className)} {...rest}>
        {slot.wrap(
          <>
            {icon}
            {slot.inner}
          </>
        )}
      </Comp>
    );
  }
);
