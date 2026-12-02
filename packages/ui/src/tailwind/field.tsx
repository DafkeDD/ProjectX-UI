"use client";
import * as React from "react";
import { cn } from "./tw";
import { Label } from "./label";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_FIELD: Record<string, string> = {
  "labelrow": "flex items-center justify-between gap-[10px] [.ui-field-horizontal_&]:w-[200px] [.ui-field-horizontal_&]:flex-none [.ui-field-horizontal_&]:pt-[11px]",
  "labelaction": "text-sm text-text-3",
  "control": "ui-field-control flex flex-col gap-[6px] min-w-0 [.ui-field-horizontal_&]:flex-1 [.ui-field-floating_&]:relative [.ui-field-floating_&]:[&_:is(input,_textarea)::placeholder]:text-transparent [.ui-field-floating_&]:[&_:is(input,_textarea):focus::placeholder]:text-text-3",
  "hint": "text-sm text-text-3 leading-[1.45]",
  "error": "text-sm text-red leading-[1.45] font-[550]",
  "disabled": "opacity-[.6]",
  "horizontal": "ui-field-horizontal flex-row items-start gap-[20px]",
  "floatlabel": "[.ui-field-floating_&]:absolute [.ui-field-floating_&]:top-0 [.ui-field-floating_&]:start-[11px] [.ui-field-floating_&]:py-0 [.ui-field-floating_&]:px-[4px] [.ui-field-floating_&]:pointer-events-none [.ui-field-floating_&]:bg-surface [.ui-field-floating_&]:text-text-3 [.ui-field-floating_&]:text-[12px] [.ui-field-floating_&]:leading-[1] [.ui-field-floating_&]:[transform:translateY(-50%)] [.ui-field-floating_&]:[transition:transform_var(--dur-fast)_var(--ease),_font-size_var(--dur-fast),_color_var(--dur-fast)] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:top-[calc(21px_*_var(--density))] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:text-base [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:[transform:translateY(-50%)] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:bg-transparent [.ui-field-floating_.ui-field-control:focus-within_&]:text-accent [.ui-field-floating_.ui-field-control:has([aria-invalid='true'])_&]:text-red motion-reduce:[.ui-field-floating_&]:[transition:none]",
  "floating": "ui-field-floating",
};

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  disabled: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Geeft de omliggende Field-context terug (id, aria-koppelingen, foutstatus). */
export function useFieldContext() {
  return React.useContext(FieldContext);
}

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "id"> {
  label?: React.ReactNode;
  /** Uitleg onder het veld. */
  hint?: React.ReactNode;
  /** Foutmelding; zet het veld automatisch in foutstatus. */
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Extra element rechts van het label (bv. een Badge of "optioneel"). */
  labelAction?: React.ReactNode;
  id?: string;
  /** Horizontale layout: label links, veld rechts. */
  orientation?: "vertical" | "horizontal";
  /**
   * Zwevend label: het label staat in het veld en klimt naar de rand zodra er
   * focus of inhoud is. Werkt met Input, Textarea, Select en PhoneInput.
   */
  floating?: boolean;
  /** Bij een zwevend label: of er al iets ingevuld staat. */
  filled?: boolean;
}

/**
 * Field — koppelt label, hint en foutmelding aan één invoerelement.
 * Kinderen krijgen automatisch `id`, `aria-describedby` en `aria-invalid`.
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    hint,
    error,
    required,
    disabled,
    labelAction,
    id,
    orientation = "vertical",
    floating,
    filled,
    className,
    children,
    ...rest
  },
  ref
) {
  const autoId = React.useId();
  const fieldId = id ?? `lui-field-${autoId}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const context: FieldContextValue = {
    id: fieldId,
    describedBy,
    invalid: Boolean(error),
    disabled: Boolean(disabled),
  };

  return (
    <FieldContext.Provider value={context}>
      <div
        ref={ref}
        className={cn(
          "flex flex-col gap-[7px] min-w-0",
          `${KLASSEN_FIELD[String(orientation)] ?? ""}`,
          floating && "ui-field-floating",
          disabled && "opacity-[.6]",
          className
        )}
        data-filled={filled ? "" : undefined}
        {...rest}
      >
        {floating ? (
          <div className="ui-field-control flex flex-col gap-[6px] min-w-0 [.ui-field-horizontal_&]:flex-1 [.ui-field-floating_&]:relative [.ui-field-floating_&]:[&_:is(input,_textarea)::placeholder]:text-transparent [.ui-field-floating_&]:[&_:is(input,_textarea):focus::placeholder]:text-text-3">
            {children}
            {label && (
              <Label htmlFor={fieldId} required={required} className="[.ui-field-floating_&]:absolute [.ui-field-floating_&]:top-0 [.ui-field-floating_&]:start-[11px] [.ui-field-floating_&]:py-0 [.ui-field-floating_&]:px-[4px] [.ui-field-floating_&]:pointer-events-none [.ui-field-floating_&]:bg-surface [.ui-field-floating_&]:text-text-3 [.ui-field-floating_&]:text-[12px] [.ui-field-floating_&]:leading-[1] [.ui-field-floating_&]:[transform:translateY(-50%)] [.ui-field-floating_&]:[transition:transform_var(--dur-fast)_var(--ease),_font-size_var(--dur-fast),_color_var(--dur-fast)] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:top-[calc(21px_*_var(--density))] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:text-base [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:[transform:translateY(-50%)] [.ui-field-floating:not([data-filled])_.ui-field-control:has(:placeholder-shown:not(:focus)):not(:has(.ui-phone))_&]:bg-transparent [.ui-field-floating_.ui-field-control:focus-within_&]:text-accent [.ui-field-floating_.ui-field-control:has([aria-invalid='true'])_&]:text-red motion-reduce:[.ui-field-floating_&]:[transition:none]">
                {label}
              </Label>
            )}
            {error && (
              <span className="text-sm text-red leading-[1.45] font-[550]" id={errorId} role="alert">
                {error}
              </span>
            )}
            {hint && !error && (
              <span className="text-sm text-text-3 leading-[1.45]" id={hintId}>
                {hint}
              </span>
            )}
          </div>
        ) : (
          <>
        {(label || labelAction) && (
          <div className="flex items-center justify-between gap-[10px] [.ui-field-horizontal_&]:w-[200px] [.ui-field-horizontal_&]:flex-none [.ui-field-horizontal_&]:pt-[11px]">
            {label && (
              <Label htmlFor={fieldId} required={required}>
                {label}
              </Label>
            )}
            {labelAction && <span className="text-sm text-text-3">{labelAction}</span>}
          </div>
        )}
        <div className="ui-field-control flex flex-col gap-[6px] min-w-0 [.ui-field-horizontal_&]:flex-1 [.ui-field-floating_&]:relative [.ui-field-floating_&]:[&_:is(input,_textarea)::placeholder]:text-transparent [.ui-field-floating_&]:[&_:is(input,_textarea):focus::placeholder]:text-text-3">
          {children}
          {error && (
            <span className="text-sm text-red leading-[1.45] font-[550]" id={errorId} role="alert">
              {error}
            </span>
          )}
          {hint && !error && (
            <span className="text-sm text-text-3 leading-[1.45]" id={hintId}>
              {hint}
            </span>
          )}
        </div>
          </>
        )}
      </div>
    </FieldContext.Provider>
  );
});

/** Zet Field-context om naar props voor een invoerelement. */
export function useFieldProps(props: {
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  "aria-describedby"?: string;
}) {
  const context = useFieldContext();
  if (!context) return props;
  return {
    ...props,
    id: props.id ?? context.id,
    disabled: props.disabled ?? context.disabled,
    invalid: props.invalid ?? context.invalid,
    "aria-describedby": props["aria-describedby"] ?? context.describedBy,
  };
}
