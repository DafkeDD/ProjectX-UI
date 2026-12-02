"use client";
import * as React from "react";
import { cn } from "./tw";
import { Slot, slotChildren } from "../lib/slot";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TOGGLE: Record<string, string> = {
  "outline": "border-border bg-surface [&:hover:not(:disabled)]:bg-surface-2",
  "sm": "ui-toggle-sm h-[calc(30px_*_var(--density))] py-0 px-[9px] text-[12.5px]",
  "lg": "ui-toggle-lg h-[calc(42px_*_var(--density))] py-0 px-[16px] text-[14.5px]",
  "icon-only": "p-0 w-[calc(36px_*_var(--density))] [&.ui-toggle-sm]:w-[calc(30px_*_var(--density))] [&.ui-toggle-lg]:w-[calc(42px_*_var(--density))]",
  "icon": "inline-flex [&_svg]:w-[16px] [&_svg]:h-[16px]",
  "group": "inline-flex items-center gap-[4px] flex-wrap",
  "group-joined": "ui-toggle-group-joined gap-0",
};

const KLASSEN_TOGGLE_2: Record<string, string> = {
  "outline": "border-border bg-surface [&:hover:not(:disabled)]:bg-surface-2",
  "sm": "ui-toggle-sm h-[calc(30px_*_var(--density))] py-0 px-[9px] text-[12.5px]",
  "lg": "ui-toggle-lg h-[calc(42px_*_var(--density))] py-0 px-[16px] text-[14.5px]",
  "icon-only": "p-0 w-[calc(36px_*_var(--density))] [&.ui-toggle-sm]:w-[calc(30px_*_var(--density))] [&.ui-toggle-lg]:w-[calc(42px_*_var(--density))]",
  "icon": "inline-flex [&_svg]:w-[16px] [&_svg]:h-[16px]",
  "group": "inline-flex items-center gap-[4px] flex-wrap",
  "group-joined": "ui-toggle-group-joined gap-0",
};

export interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "sm" | "md" | "lg";
  /** "ghost" is doorzichtig tot je hem indrukt, "outline" heeft altijd een rand. */
  variant?: "ghost" | "outline";
  icon?: React.ReactNode;
  asChild?: boolean;
}

/**
 * Toggle — knop die ingedrukt blijft staan, zoals vet of cursief in een
 * werkbalk. Voor aan/uit-instellingen gebruik je Switch.
 */
export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  {
    pressed,
    defaultPressed = false,
    onPressedChange,
    size = "md",
    variant = "ghost",
    icon,
    asChild,
    className,
    children,
    onClick,
    ...rest
  },
  ref
) {
  const [aan, setAan] = useControllableState<boolean>({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  });
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const slot = slotChildren(asChild, children);

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      aria-pressed={aan}
      data-state={aan ? "on" : "off"}
      className={cn(
        "ui-toggle [.ui-btn-group-joined>&]:rounded-none [.ui-btn-group-joined>&]:ml-[-1px] [.ui-btn-group-joined>&]:border-border [.ui-btn-group-joined>&]:first:rounded-[var(--r-sm)_0_0_var(--r-sm)] [.ui-btn-group-joined>&]:first:ml-0 [.ui-btn-group-joined>&]:last:rounded-[0_var(--r-sm)_var(--r-sm)_0] [.ui-btn-group-joined>&]:hover:relative [.ui-btn-group-joined>&]:hover:z-[1] [.ui-btn-group-joined>&]:focus-visible:relative [.ui-btn-group-joined>&]:focus-visible:z-[1] [.ui-btn-group-joined>&]:data-[state=on]:relative [.ui-btn-group-joined>&]:data-[state=on]:z-[1] inline-flex items-center justify-center gap-[7px] h-[calc(36px_*_var(--density))] py-0 px-[12px] border border-solid border-transparent rounded-sm bg-transparent text-text-2 text-[13.5px] font-semibold whitespace-nowrap cursor-pointer [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)_var(--ease)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed data-[state=on]:bg-accent-tint data-[state=on]:text-accent data-[state=on]:border-accent-border [&[data-state='on']:hover:not(:disabled)]:bg-[color:color-mix(in_srgb,_var(--accent-tint)_72%,_var(--accent))] [.ui-toggle-group-joined_&]:border-border [.ui-toggle-group-joined_&]:bg-surface [.ui-toggle-group-joined_&]:rounded-none [.ui-toggle-group-joined_.ui-toggle+&]:ml-[-1px] [.ui-toggle-group-joined_&]:first:rounded-[var(--r-sm)_0_0_var(--r-sm)] [.ui-toggle-group-joined_&]:last:rounded-[0_var(--r-sm)_var(--r-sm)_0] [.ui-toggle-group-joined_&]:data-[state=on]:relative [.ui-toggle-group-joined_&]:data-[state=on]:z-[1]",
        `${KLASSEN_TOGGLE[String(size)] ?? ""}`,
        `${KLASSEN_TOGGLE_2[String(variant)] ?? ""}`,
        !slot.inner && "p-0 w-[calc(36px_*_var(--density))] [&.ui-toggle-sm]:w-[calc(30px_*_var(--density))] [&.ui-toggle-lg]:w-[calc(42px_*_var(--density))]",
        className
      )}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        setAan(!aan);
      }}
      {...rest}
    >
      {slot.wrap(
        <>
          {icon && <span className="inline-flex [&_svg]:w-[16px] [&_svg]:h-[16px]">{icon}</span>}
          {slot.inner}
        </>
      )}
    </Comp>
  );
});

/* ------------------------------------------------------------------ */
/* ToggleGroup                                                         */
/* ------------------------------------------------------------------ */
interface ToggleGroupContextValue {
  waarden: string[];
  wissel: (value: string) => void;
  size: "sm" | "md" | "lg";
  variant: "ghost" | "outline";
  disabled?: boolean;
}

const ToggleGroupContext = React.createContext<ToggleGroupContextValue | null>(null);

export interface ToggleGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** "single" laat één keuze toe, "multiple" meerdere. */
  type?: "single" | "multiple";
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string & string[]) => void;
  size?: "sm" | "md" | "lg";
  variant?: "ghost" | "outline";
  disabled?: boolean;
  /** Knoppen aan elkaar geplakt in plaats van los. */
  joined?: boolean;
}

/** ToggleGroup — rij toggles die samen één keuze of een set keuzes vormen. */
export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
  {
    type = "single",
    value,
    defaultValue,
    onValueChange,
    size = "md",
    variant = "ghost",
    disabled,
    joined,
    className,
    children,
    ...rest
  },
  ref
) {
  const naarLijst = (waarde: string | string[] | undefined): string[] =>
    waarde === undefined ? [] : Array.isArray(waarde) ? waarde : [waarde];

  const [waarden, setWaarden] = useControllableState<string[]>({
    value: value === undefined ? undefined : naarLijst(value),
    defaultValue: naarLijst(defaultValue),
    onChange: (volgende) => onValueChange?.((type === "single" ? (volgende[0] ?? "") : volgende) as string & string[]),
  });

  const wissel = (keuze: string) => {
    if (type === "single") {
      setWaarden(waarden.includes(keuze) ? [] : [keuze]);
      return;
    }
    setWaarden(waarden.includes(keuze) ? waarden.filter((w) => w !== keuze) : [...waarden, keuze]);
  };

  return (
    <ToggleGroupContext.Provider value={{ waarden, wissel, size, variant, disabled }}>
      <div
        ref={ref}
        role="group"
        className={cn("inline-flex items-center gap-[4px] flex-wrap", joined && "ui-toggle-group-joined gap-0", className)}
        {...rest}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
});

export interface ToggleGroupItemProps extends Omit<ToggleProps, "pressed" | "defaultPressed" | "onPressedChange"> {
  value: string;
}

export const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem({ value, size, variant, disabled, ...rest }, ref) {
    const groep = React.useContext(ToggleGroupContext);
    if (!groep) throw new Error("<ToggleGroupItem> moet binnen <ToggleGroup> staan.");

    return (
      <Toggle
        ref={ref}
        pressed={groep.waarden.includes(value)}
        onPressedChange={() => groep.wissel(value)}
        size={size ?? groep.size}
        variant={variant ?? groep.variant}
        disabled={disabled ?? groep.disabled}
        {...rest}
      />
    );
  }
);
