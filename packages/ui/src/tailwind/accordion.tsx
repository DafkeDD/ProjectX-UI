"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_ACCORDION: Record<string, string> = {
  "bordered": "ui-accordion-bordered border border-solid border-border rounded-lg bg-surface overflow-hidden",
  "item": "ui-accordion-item [.ui-accordion-bordered_.ui-accordion-item+&]:border-t [.ui-accordion-bordered_.ui-accordion-item+&]:border-solid [.ui-accordion-bordered_.ui-accordion-item+&]:border-t-border [.ui-accordion-separated_&]:border [.ui-accordion-separated_&]:border-solid [.ui-accordion-separated_&]:border-border [.ui-accordion-separated_&]:rounded-md [.ui-accordion-separated_&]:bg-surface [.ui-accordion-separated_&]:overflow-hidden [.ui-accordion-separated_&]:data-[state=open]:border-border-strong [.ui-accordion-plain_.ui-accordion-item+&]:border-t [.ui-accordion-plain_.ui-accordion-item+&]:border-solid [.ui-accordion-plain_.ui-accordion-item+&]:border-t-border [.ui-accordion-card_&]:border [.ui-accordion-card_&]:border-solid [.ui-accordion-card_&]:border-border [.ui-accordion-card_&]:rounded-md [.ui-accordion-card_&]:bg-surface [.ui-accordion-card_&]:overflow-hidden [.ui-accordion-card_&]:[transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [.ui-accordion-card_&]:hover:border-border-strong [.ui-accordion-card_&]:[&:has([data-state='open'])]:border-accent [.ui-accordion-card_&]:[&:has([data-state='open'])]:shadow-[0_0_0_3px_color-mix(in_oklab,_var(--accent)_12%,_transparent)]",
  "separated": "ui-accordion-separated gap-[10px]",
  "trigger": "ui-accordion-trigger flex items-center gap-[11px] w-full py-[15px] px-[18px] border-0 bg-transparent text-[14.5px] font-semibold text-text text-left cursor-pointer [transition:background_var(--dur-fast)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring [.ui-accordion-item[data-disabled]_&]:opacity-[.5] [.ui-accordion-item[data-disabled]_&]:cursor-not-allowed [.ui-accordion-card_&]:py-[13px] [.ui-accordion-card_&]:px-[15px] [.ui-accordion-card_&]:items-start",
  "icon": "inline-flex text-text-3 flex-none [.ui-accordion-card_&]:grid [.ui-accordion-card_&]:place-items-center [.ui-accordion-card_&]:w-[30px] [.ui-accordion-card_&]:h-[30px] [.ui-accordion-card_&]:flex-none [.ui-accordion-card_&]:rounded-sm [.ui-accordion-card_&]:bg-[color:color-mix(in_oklab,_var(--accent)_12%,_transparent)] [.ui-accordion-card_&]:text-accent",
  "label": "flex-1 min-w-0",
  "caret": "flex-none text-text-3 [transition:transform_var(--dur)] [.ui-accordion-trigger[data-state='open']_&]:[transform:rotate(180deg)]",
  "content": "ui-accordion-content grid grid-rows-[0fr] opacity-[0] [transition:grid-template-rows_var(--dur-slow)_var(--ease),_opacity_var(--dur)_var(--ease)] data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-[1] motion-reduce:[transition:none] [.ui-accordion-card_&]:px-[15px]",
  "content-wrap": "overflow-hidden min-h-0 [.ui-accordion-content[data-state='closed']_&]:invisible [.ui-accordion-content[data-state='closed']_&]:[transition:visibility_0s_linear_var(--dur-slow)]",
  "content-inner": "p-[0_18px_17px] text-[13.5px] text-text-2 leading-[1.6]",
  "card": "ui-accordion-card grid gap-[10px] border-0",
  "text": "grid gap-[2px] min-w-0 flex-1 text-start",
  "description": "text-[12.5px] font-normal text-text-3",
  "plain": "ui-accordion-plain",
};

interface AccordionContextValue {
  open: string[];
  toggle: (value: string) => void;
  variant: "bordered" | "separated" | "plain" | "card";
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);
const ItemContext = React.createContext<string | null>(null);

function useAccordion(component: string): AccordionContextValue {
  const context = React.useContext(AccordionContext);
  if (!context) throw new Error(`<${component}> moet binnen <Accordion> staan.`);
  return context;
}

export interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** "single" sluit andere items bij het openen van een item. */
  type?: "single" | "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** "single" met collapsible=false houdt er altijd één open. */
  collapsible?: boolean;
  variant?: "bordered" | "separated" | "plain" | "card";
}

/** Accordion — in- en uitklapbare secties. */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    type = "single",
    value,
    defaultValue = [],
    onValueChange,
    collapsible = true,
    variant = "bordered",
    className,
    children,
    ...rest
  },
  ref
) {
  const [open, setOpen] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const toggle = (item: string) => {
    const isOpen = open.includes(item);
    if (type === "single") {
      if (isOpen && !collapsible) return;
      setOpen(isOpen ? [] : [item]);
    } else {
      setOpen(isOpen ? open.filter((entry) => entry !== item) : [...open, item]);
    }
  };

  return (
    <AccordionContext.Provider value={{ open, toggle, variant }}>
      <div ref={ref} className={cn("flex flex-col min-w-0", `${KLASSEN_ACCORDION[String(variant)] ?? ""}`, className)} {...rest}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
});

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { value, disabled, className, children, ...rest },
  ref
) {
  const { open } = useAccordion("AccordionItem");
  const isOpen = open.includes(value);

  return (
    <ItemContext.Provider value={value}>
      <div
        ref={ref}
        data-state={isOpen ? "open" : "closed"}
        data-disabled={disabled ? "" : undefined}
        className={cn("ui-accordion-item [.ui-accordion-bordered_.ui-accordion-item+&]:border-t [.ui-accordion-bordered_.ui-accordion-item+&]:border-solid [.ui-accordion-bordered_.ui-accordion-item+&]:border-t-border [.ui-accordion-separated_&]:border [.ui-accordion-separated_&]:border-solid [.ui-accordion-separated_&]:border-border [.ui-accordion-separated_&]:rounded-md [.ui-accordion-separated_&]:bg-surface [.ui-accordion-separated_&]:overflow-hidden [.ui-accordion-separated_&]:data-[state=open]:border-border-strong [.ui-accordion-plain_.ui-accordion-item+&]:border-t [.ui-accordion-plain_.ui-accordion-item+&]:border-solid [.ui-accordion-plain_.ui-accordion-item+&]:border-t-border [.ui-accordion-card_&]:border [.ui-accordion-card_&]:border-solid [.ui-accordion-card_&]:border-border [.ui-accordion-card_&]:rounded-md [.ui-accordion-card_&]:bg-surface [.ui-accordion-card_&]:overflow-hidden [.ui-accordion-card_&]:[transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] [.ui-accordion-card_&]:hover:border-border-strong [.ui-accordion-card_&]:[&:has([data-state='open'])]:border-accent [.ui-accordion-card_&]:[&:has([data-state='open'])]:shadow-[0_0_0_3px_color-mix(in_oklab,_var(--accent)_12%,_transparent)]", className)}
        {...rest}
      >
        {children}
      </div>
    </ItemContext.Provider>
  );
});

export interface AccordionTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  /** Tweede regel onder het label; vooral bedoeld voor variant "card". */
  description?: React.ReactNode;
}

export const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger({ icon, description, className, children, ...rest }, ref) {
    const { open, toggle } = useAccordion("AccordionTrigger");
    const value = React.useContext(ItemContext);
    const isOpen = value ? open.includes(value) : false;

    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={isOpen}
        data-state={isOpen ? "open" : "closed"}
        className={cn("ui-accordion-trigger flex items-center gap-[11px] w-full py-[15px] px-[18px] border-0 bg-transparent text-[14.5px] font-semibold text-text text-left cursor-pointer [transition:background_var(--dur-fast)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring [.ui-accordion-item[data-disabled]_&]:opacity-[.5] [.ui-accordion-item[data-disabled]_&]:cursor-not-allowed [.ui-accordion-card_&]:py-[13px] [.ui-accordion-card_&]:px-[15px] [.ui-accordion-card_&]:items-start", className)}
        onClick={() => value && toggle(value)}
        {...rest}
      >
        {icon && <span className="inline-flex text-text-3 flex-none [.ui-accordion-card_&]:grid [.ui-accordion-card_&]:place-items-center [.ui-accordion-card_&]:w-[30px] [.ui-accordion-card_&]:h-[30px] [.ui-accordion-card_&]:flex-none [.ui-accordion-card_&]:rounded-sm [.ui-accordion-card_&]:bg-[color:color-mix(in_oklab,_var(--accent)_12%,_transparent)] [.ui-accordion-card_&]:text-accent">{icon}</span>}
        <span className="grid gap-[2px] min-w-0 flex-1 text-start">
          <span className="flex-1 min-w-0">{children}</span>
          {description && <span className="text-[12.5px] font-normal text-text-3">{description}</span>}
        </span>
        <Icon name="chevronDown" size={17} className="flex-none text-text-3 [transition:transform_var(--dur)] [.ui-accordion-trigger[data-state='open']_&]:[transform:rotate(180deg)]" />
      </button>
    );
  }
);

export const AccordionContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function AccordionContent({ className, children, ...rest }, ref) {
    const { open } = useAccordion("AccordionContent");
    const value = React.useContext(ItemContext);
    const isOpen = value ? open.includes(value) : false;

    return (
      <div
        ref={ref}
        // Bewust geen hidden: display none zou de hoogte-animatie blokkeren.
        // De CSS zet visibility hidden zodra hij dicht is.
        aria-hidden={!isOpen || undefined}
        data-state={isOpen ? "open" : "closed"}
        className={cn("ui-accordion-content grid grid-rows-[0fr] opacity-[0] [transition:grid-template-rows_var(--dur-slow)_var(--ease),_opacity_var(--dur)_var(--ease)] data-[state=open]:grid-rows-[1fr] data-[state=open]:opacity-[1] motion-reduce:[transition:none] [.ui-accordion-card_&]:px-[15px]", className)}
        {...rest}
      >
        {/* De wikkel wordt door de grid-animatie naar nul geknepen; de padding
            zit een niveau dieper, anders blijft die zichtbaar als hij dicht is. */}
        <div className="overflow-hidden min-h-0 [.ui-accordion-content[data-state='closed']_&]:invisible [.ui-accordion-content[data-state='closed']_&]:[transition:visibility_0s_linear_var(--dur-slow)]">
          <div className="p-[0_18px_17px] text-[13.5px] text-text-2 leading-[1.6]">{children}</div>
        </div>
      </div>
    );
  }
);
