"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SWITCH: Record<string, string> = {
  "thumb": "absolute top-[2.5px] left-[2.5px] w-[18px] h-[18px] rounded-full bg-surface shadow-sm [.ui-switch[data-state='on']_&]:[transform:translateX(17px)] [.ui-switch-sm_&]:w-[14px] [.ui-switch-sm_&]:h-[14px] [.ui-switch-sm_&]:top-[2.5px] [.ui-switch-sm_&]:left-[2.5px] [.ui-switch-sm[data-state='on']_&]:[transform:translateX(13px)] [transition:transform_.32s_var(--ease-pop),_width_.2s_var(--ease-out)] [.ui-switch:active:not(:disabled)_&]:w-[23px] [.ui-switch[data-state='on']:active:not(:disabled)_&]:[transform:translateX(12px)] [.ui-switch-sm:active:not(:disabled)_&]:w-[18px] [.ui-switch-sm[data-state='on']:active:not(:disabled)_&]:[transform:translateX(9px)]",
  "sm": "ui-switch-sm w-[32px] h-[19px]",
  "row": "flex items-start gap-[11px] cursor-pointer",
  "row-reverse": "flex-row-reverse justify-between",
  "row-disabled": "cursor-not-allowed opacity-[.6]",
  "text": "flex flex-col gap-[2px] min-w-0",
  "label": "text-[13.5px] font-[550] text-text leading-[1.35]",
  "description": "text-sm text-text-3 leading-[1.45]",
};

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md";
  /** Label links van de schakelaar in plaats van rechts. */
  labelPosition?: "left" | "right";
}

/** Switch — aan/uit-schakelaar (role="switch"). */
export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    label,
    description,
    size = "md",
    labelPosition = "right",
    className,
    disabled,
    onClick,
    ...rest
  },
  ref
) {
  const [on, setOn] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });

  const control = (
    // onClick staat bewust ná {...rest}: anders overschrijft een eigen onClick
    // de handler die de schakelaar omzet, en schakelt hij niet meer.
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      data-state={on ? "on" : "off"}
      className={cn("ui-switch relative w-[40px] h-[23px] flex-none p-0 border-0 rounded-full bg-border-strong cursor-pointer [transition:background_var(--dur)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed data-[state=on]:bg-accent", `${KLASSEN_SWITCH[String(size)] ?? ""}`, !label && !description && className)}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        setOn(!on);
      }}
    >
      <span className="absolute top-[2.5px] left-[2.5px] w-[18px] h-[18px] rounded-full bg-surface shadow-sm [.ui-switch[data-state='on']_&]:[transform:translateX(17px)] [.ui-switch-sm_&]:w-[14px] [.ui-switch-sm_&]:h-[14px] [.ui-switch-sm_&]:top-[2.5px] [.ui-switch-sm_&]:left-[2.5px] [.ui-switch-sm[data-state='on']_&]:[transform:translateX(13px)] [transition:transform_.32s_var(--ease-pop),_width_.2s_var(--ease-out)] [.ui-switch:active:not(:disabled)_&]:w-[23px] [.ui-switch[data-state='on']:active:not(:disabled)_&]:[transform:translateX(12px)] [.ui-switch-sm:active:not(:disabled)_&]:w-[18px] [.ui-switch-sm[data-state='on']:active:not(:disabled)_&]:[transform:translateX(9px)]" />
    </button>
  );

  if (!label && !description) return control;

  return (
    <label className={cn("flex items-start gap-[11px] cursor-pointer", labelPosition === "left" && "flex-row-reverse justify-between", disabled && "cursor-not-allowed opacity-[.6]", className)}>
      {control}
      <span className="flex flex-col gap-[2px] min-w-0">
        {label && <span className="text-[13.5px] font-[550] text-text leading-[1.35]">{label}</span>}
        {description && <span className="text-sm text-text-3 leading-[1.45]">{description}</span>}
      </span>
    </label>
  );
});
