"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useFieldContext } from "./field";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_CHECKBOX: Record<string, string> = {
  "input": "ui-checkbox-input absolute inset-0 m-0 opacity-[0] cursor-pointer w-full h-full disabled:cursor-not-allowed",
  "box": "grid place-items-center w-[18px] h-[18px] rounded-xs bg-surface border-[1.5px] border-solid border-border-strong text-accent-fg pointer-events-none [&_svg]:opacity-[0] [.ui-checkbox-sm_&]:w-[15px] [.ui-checkbox-sm_&]:h-[15px] [.ui-checkbox-input:hover:not(:disabled)+&]:border-text-3 [.ui-checkbox-input:focus-visible+&]:border-accent [.ui-checkbox-input:focus-visible+&]:shadow-ring [.ui-checkbox-input:checked+&]:bg-accent [.ui-checkbox-input:checked+&]:border-accent [.ui-checkbox-input:indeterminate+&]:bg-accent [.ui-checkbox-input:indeterminate+&]:border-accent [.ui-checkbox-input:checked+&]:[&_svg]:opacity-[1] [.ui-checkbox-input:checked+&]:[&_svg]:[transform:none] [.ui-checkbox-input:indeterminate+&]:[&_svg]:opacity-[1] [.ui-checkbox-input:indeterminate+&]:[&_svg]:[transform:none] [.ui-checkbox-input:disabled+&]:bg-surface-3 [.ui-checkbox-input:disabled+&]:border-border [.ui-checkbox-input:disabled:checked+&]:bg-text-3 [.ui-checkbox-input:disabled:checked+&]:border-text-3 [&_svg]:[transition:opacity_var(--dur-fast),_transform_.3s_var(--ease-pop)] [&_svg]:[transform:scale(.4)_rotate(-20deg)] [.ui-checkbox-input:checked+&]:[animation:lui-check-pulse_.45s_var(--ease-out)] [.ui-checkbox-input:active:not(:disabled)+&]:[transform:scale(.9)] [transition:background_var(--dur-fast),_border-color_var(--dur-fast),_box-shadow_var(--dur-fast),_transform_.2s_var(--ease-pop)] [.ui-datatable[data-header='accent']_thead_&]:[border-color:color-mix(in_oklab,_var(--accent-fg)_70%,_transparent)] [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:bg-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:border-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:text-accent [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:bg-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:border-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:text-accent",
  "row": "flex items-start gap-[10px] cursor-pointer py-[1px] px-0",
  "row-disabled": "cursor-not-allowed opacity-[.6]",
  "text": "flex flex-col gap-[2px] min-w-0",
  "label": "text-[13.5px] font-[550] text-text leading-[1.35]",
  "description": "text-sm text-text-3 leading-[1.45]",
  "sm": "ui-checkbox-sm",
};

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  /** Extra uitleg onder het label. */
  description?: React.ReactNode;
  /** Derde staat: gedeeltelijk aangevinkt. */
  indeterminate?: boolean;
  size?: "sm" | "md";
}

/** Checkbox — eigen vormgeving bovenop een echte <input type="checkbox">. */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate, size = "md", className, id, disabled, ...rest },
  ref
) {
  const context = useFieldContext();
  const autoId = React.useId();
  const inputId = id ?? context?.id ?? `lui-checkbox-${autoId}`;
  const inner = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (inner.current) inner.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  const control = (
    <span className={cn("ui-checkbox relative inline-grid place-items-center flex-none", `${KLASSEN_CHECKBOX[String(size)] ?? ""}`)}>
      <input
        ref={(node) => {
          inner.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
        }}
        id={inputId}
        type="checkbox"
        className="ui-checkbox-input absolute inset-0 m-0 opacity-[0] cursor-pointer w-full h-full disabled:cursor-not-allowed"
        disabled={disabled ?? context?.disabled}
        {...rest}
      />
      <span className="grid place-items-center w-[18px] h-[18px] rounded-xs bg-surface border-[1.5px] border-solid border-border-strong text-accent-fg pointer-events-none [&_svg]:opacity-[0] [.ui-checkbox-sm_&]:w-[15px] [.ui-checkbox-sm_&]:h-[15px] [.ui-checkbox-input:hover:not(:disabled)+&]:border-text-3 [.ui-checkbox-input:focus-visible+&]:border-accent [.ui-checkbox-input:focus-visible+&]:shadow-ring [.ui-checkbox-input:checked+&]:bg-accent [.ui-checkbox-input:checked+&]:border-accent [.ui-checkbox-input:indeterminate+&]:bg-accent [.ui-checkbox-input:indeterminate+&]:border-accent [.ui-checkbox-input:checked+&]:[&_svg]:opacity-[1] [.ui-checkbox-input:checked+&]:[&_svg]:[transform:none] [.ui-checkbox-input:indeterminate+&]:[&_svg]:opacity-[1] [.ui-checkbox-input:indeterminate+&]:[&_svg]:[transform:none] [.ui-checkbox-input:disabled+&]:bg-surface-3 [.ui-checkbox-input:disabled+&]:border-border [.ui-checkbox-input:disabled:checked+&]:bg-text-3 [.ui-checkbox-input:disabled:checked+&]:border-text-3 [&_svg]:[transition:opacity_var(--dur-fast),_transform_.3s_var(--ease-pop)] [&_svg]:[transform:scale(.4)_rotate(-20deg)] [.ui-checkbox-input:checked+&]:[animation:lui-check-pulse_.45s_var(--ease-out)] [.ui-checkbox-input:active:not(:disabled)+&]:[transform:scale(.9)] [transition:background_var(--dur-fast),_border-color_var(--dur-fast),_box-shadow_var(--dur-fast),_transform_.2s_var(--ease-pop)] [.ui-datatable[data-header='accent']_thead_&]:[border-color:color-mix(in_oklab,_var(--accent-fg)_70%,_transparent)] [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:bg-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:border-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox-input:is(:checked,_:indeterminate)+&]:text-accent [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:bg-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:border-accent-fg [.ui-datatable[data-header='accent']_thead_.ui-checkbox[data-indeterminate]_&]:text-accent" aria-hidden="true">
        <Icon name={indeterminate ? "minus" : "check"} size={size === "sm" ? 11 : 13} strokeWidth={3} />
      </span>
    </span>
  );

  if (!label && !description) {
    return <span className={cn("", className)}>{control}</span>;
  }

  return (
    <label
      className={cn("flex items-start gap-[10px] cursor-pointer py-[1px] px-0", disabled && "cursor-not-allowed opacity-[.6]", className)}
      htmlFor={inputId}
    >
      {control}
      <span className="flex flex-col gap-[2px] min-w-0">
        {label && <span className="text-[13.5px] font-[550] text-text leading-[1.35]">{label}</span>}
        {description && <span className="text-sm text-text-3 leading-[1.45]">{description}</span>}
      </span>
    </label>
  );
});
