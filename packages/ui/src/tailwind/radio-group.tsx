"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_RADIO_GROUP: Record<string, string> = {
  "vertical": "flex-col",
  "horizontal": "flex-row flex-wrap gap-[18px]",
};

interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  setValue: (value: string) => void;
  disabled?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
}

/** RadioGroup — groep keuzerondjes met gedeelde naam en waarde. */
export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { value, defaultValue, onValueChange, name, disabled, orientation = "vertical", className, children, ...rest },
  ref
) {
  const autoName = React.useId();
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (next) => next !== undefined && onValueChange?.(next),
  });

  return (
    <RadioGroupContext.Provider
      value={{ name: name ?? `lui-radio-${autoName}`, value: current, setValue: setCurrent, disabled }}
    >
      <div
        ref={ref}
        role="radiogroup"
        className={cn("flex gap-[10px]", `${KLASSEN_RADIO_GROUP[String(orientation)] ?? ""}`, className)}
        {...rest}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
});

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  value: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** Rendert de optie als een klikbare kaart. */
  card?: boolean;
}

/** Radio — één optie binnen een RadioGroup. */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, description, card, className, id, disabled, onChange, ...rest },
  ref
) {
  const group = React.useContext(RadioGroupContext);
  const autoId = React.useId();
  const inputId = id ?? `lui-radio-item-${autoId}`;
  const isDisabled = disabled ?? group?.disabled;
  const checked = group ? group.value === value : undefined;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "flex items-start gap-[10px] cursor-pointer",
        card && "ui-radio-card py-[13px] px-[15px] border border-solid border-border rounded-md bg-surface [transition:border-color_var(--dur),_background_var(--dur),_box-shadow_var(--dur)] [&:hover:not(.ui-radio-disabled)]:border-border-strong",
        checked && "[&.ui-radio-card]:border-accent [&.ui-radio-card]:bg-accent-tint [&.ui-radio-card]:shadow-sm",
        isDisabled && "ui-radio-disabled cursor-not-allowed opacity-[.6]",
        className
      )}
    >
      <span className="relative inline-grid place-items-center flex-none">
        <input
          ref={ref}
          id={inputId}
          type="radio"
          className="ui-radio-input absolute inset-0 w-full h-full m-0 opacity-[0] cursor-pointer disabled:cursor-not-allowed"
          name={group?.name}
          value={value}
          checked={checked}
          disabled={isDisabled}
          {...rest}
          // Ná {...rest}: een eigen onChange mag de groepskeuze niet stilzwijgend
          // overschrijven, anders selecteert de optie niet meer.
          onChange={(event) => {
            onChange?.(event);
            group?.setValue(value);
          }}
        />
        <span className="w-[18px] h-[18px] rounded-full bg-surface border-[1.5px] border-solid border-border-strong grid place-items-center pointer-events-none after:content-[''] after:w-[8px] after:h-[8px] after:rounded-full after:bg-accent after:[transform:scale(0)] [.ui-radio-input:hover:not(:disabled)+&]:border-text-3 [.ui-radio-input:focus-visible+&]:border-accent [.ui-radio-input:focus-visible+&]:shadow-ring [.ui-radio-input:checked+&]:border-accent [.ui-radio-input:checked+&]:after:[transform:scale(1)] [.ui-radio-input:disabled+&]:bg-surface-3 [.ui-radio-input:disabled+&]:border-border after:[transition:transform_.3s_var(--ease-pop)] [.ui-radio-input:checked+&]:[animation:lui-check-pulse_.45s_var(--ease-out)] [.ui-radio-input:active:not(:disabled)+&]:[transform:scale(.9)] [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast),_transform_.2s_var(--ease-pop)]" aria-hidden="true" />
      </span>
      {(label || description) && (
        <span className="flex flex-col gap-[2px] min-w-0">
          {label && <span className="text-[13.5px] font-[550] text-text leading-[1.35]">{label}</span>}
          {description && <span className="text-sm text-text-3 leading-[1.45]">{description}</span>}
        </span>
      )}
    </label>
  );
});
