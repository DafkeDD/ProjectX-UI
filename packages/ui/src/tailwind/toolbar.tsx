"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TOOLBAR: Record<string, string> = {
  "bordered": "bg-surface-2 border border-solid border-border",
  "vertical": "ui-toolbar-vertical flex-col items-stretch w-[max-content]",
  "group": "flex items-center gap-[2px] [.ui-toolbar-vertical_&]:flex-col",
  "separator": "w-[1px] self-stretch my-[3px] mx-[5px] bg-border flex-none [.ui-toolbar-vertical_&]:w-auto [.ui-toolbar-vertical_&]:h-[1px] [.ui-toolbar-vertical_&]:my-[5px] [.ui-toolbar-vertical_&]:mx-[3px]",
  "spacer": "flex-1",
  "btn": "inline-flex items-center justify-center gap-[6px] min-w-[calc(30px_*_var(--density))] h-[calc(30px_*_var(--density))] py-0 px-[8px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&_svg]:w-[16px] [&_svg]:h-[16px] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[active]:bg-accent-tint data-[active]:text-accent-active [.ui-toolbar-sm_&]:min-w-[26px] [.ui-toolbar-sm_&]:h-[26px] [.ui-toolbar-sm_&]:py-0 [.ui-toolbar-sm_&]:px-[6px] [.ui-toolbar-sm_&]:text-[12px] [.ui-toolbar-sm_&]:[&_svg]:w-[14px] [.ui-toolbar-sm_&]:[&_svg]:h-[14px]",
  "sm": "ui-toolbar-sm p-[3px]",
};

const KLASSEN_TOOLBAR_2: Record<string, string> = {
  "bordered": "bg-surface-2 border border-solid border-border",
  "vertical": "ui-toolbar-vertical flex-col items-stretch w-[max-content]",
  "group": "flex items-center gap-[2px] [.ui-toolbar-vertical_&]:flex-col",
  "separator": "w-[1px] self-stretch my-[3px] mx-[5px] bg-border flex-none [.ui-toolbar-vertical_&]:w-auto [.ui-toolbar-vertical_&]:h-[1px] [.ui-toolbar-vertical_&]:my-[5px] [.ui-toolbar-vertical_&]:mx-[3px]",
  "spacer": "flex-1",
  "btn": "inline-flex items-center justify-center gap-[6px] min-w-[calc(30px_*_var(--density))] h-[calc(30px_*_var(--density))] py-0 px-[8px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&_svg]:w-[16px] [&_svg]:h-[16px] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[active]:bg-accent-tint data-[active]:text-accent-active [.ui-toolbar-sm_&]:min-w-[26px] [.ui-toolbar-sm_&]:h-[26px] [.ui-toolbar-sm_&]:py-0 [.ui-toolbar-sm_&]:px-[6px] [.ui-toolbar-sm_&]:text-[12px] [.ui-toolbar-sm_&]:[&_svg]:w-[14px] [.ui-toolbar-sm_&]:[&_svg]:h-[14px]",
  "sm": "ui-toolbar-sm p-[3px]",
};

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md";
  /** Rand en achtergrond rond de balk. */
  bordered?: boolean;
  orientation?: "horizontal" | "vertical";
}

/** Toolbar — knoppenrij met groepen en scheidingslijnen (opmaak, filters, acties). */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { size = "md", bordered = true, orientation = "horizontal", className, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      role="toolbar"
      aria-orientation={orientation}
      className={cn(
        "flex items-center gap-[3px] p-[4px] rounded-sm min-w-0",
        `${KLASSEN_TOOLBAR[String(size)] ?? ""}`,
        `${KLASSEN_TOOLBAR_2[String(orientation)] ?? ""}`,
        bordered && "bg-surface-2 border border-solid border-border",
        className
      )}
      {...rest}
    />
  );
});

/** Groep knoppen die bij elkaar horen. */
export const ToolbarGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function ToolbarGroup({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex items-center gap-[2px] [.ui-toolbar-vertical_&]:flex-col", className)} {...rest} />;
  }
);

export const ToolbarSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function ToolbarSeparator({ className, ...rest }, ref) {
    return (
      <div ref={ref} role="separator" className={cn("w-[1px] self-stretch my-[3px] mx-[5px] bg-border flex-none [.ui-toolbar-vertical_&]:w-auto [.ui-toolbar-vertical_&]:h-[1px] [.ui-toolbar-vertical_&]:my-[5px] [.ui-toolbar-vertical_&]:mx-[3px]", className)} {...rest} />
    );
  }
);

/** Duwt alles erna naar de rechterkant van de balk. */
export const ToolbarSpacer = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function ToolbarSpacer({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex-1", className)} {...rest} />;
  }
);

export interface ToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Ingedrukte staat, bv. vet of cursief dat aan staat. */
  active?: boolean;
  label?: string;
}

/** ToolbarButton — compacte knop met aan/uit-staat. */
export const ToolbarButton = React.forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton({ active, label, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={active}
        data-active={active ? "" : undefined}
        aria-label={label}
        title={label}
        className={cn("inline-flex items-center justify-center gap-[6px] min-w-[calc(30px_*_var(--density))] h-[calc(30px_*_var(--density))] py-0 px-[8px] border-0 bg-transparent rounded-xs text-[13px] font-semibold text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&_svg]:w-[16px] [&_svg]:h-[16px] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[active]:bg-accent-tint data-[active]:text-accent-active [.ui-toolbar-sm_&]:min-w-[26px] [.ui-toolbar-sm_&]:h-[26px] [.ui-toolbar-sm_&]:py-0 [.ui-toolbar-sm_&]:px-[6px] [.ui-toolbar-sm_&]:text-[12px] [.ui-toolbar-sm_&]:[&_svg]:w-[14px] [.ui-toolbar-sm_&]:[&_svg]:h-[14px]", className)}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
