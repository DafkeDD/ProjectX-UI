"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface SwatchPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Kleuren om uit te kiezen; elke geldige CSS-kleur mag. */
  colors: string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (color: string) => void;
  size?: number;
  /** Vierkant met afgeronde hoeken in plaats van rond. */
  square?: boolean;
  /** Toont een eigen-kleurknop met de systeemkiezer. */
  allowCustom?: boolean;
  label?: string;
}

/** SwatchPicker — kleur kiezen uit een rij stalen, bv. een lijst- of accentkleur. */
export const SwatchPicker = React.forwardRef<HTMLDivElement, SwatchPickerProps>(
  function SwatchPicker(
    { colors, value, defaultValue, onValueChange, size = 28, square, allowCustom, label = "Kleur", className, ...rest },
    ref
  ) {
    const [current, setCurrent] = useControllableState<string>({
      value,
      defaultValue: defaultValue ?? colors[0] ?? "",
      onChange: onValueChange,
    });

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-label={label}
        className={cn("flex flex-wrap items-center gap-[9px]", className)}
        {...rest}
      >
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={current === color}
            aria-label={color}
            title={color}
            className={cn("grid place-items-center flex-none rounded-full border-[2px] border-solid border-transparent shadow-[0_0_0_1px_color-mix(in_srgb,_var(--text)_12%,_transparent)] text-[color:#fff] cursor-pointer p-0 [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] hover:[transform:scale(1.08)] focus-visible:outline-none focus-visible:shadow-ring aria-checked:shadow-[0_0_0_2px_var(--surface),_0_0_0_4px_currentColor]", square && "rounded-sm")}
            style={{ width: size, height: size, background: color }}
            onClick={() => setCurrent(color)}
          >
            {current === color && <Icon name="check" size={Math.max(12, size * 0.5)} strokeWidth={3} />}
          </button>
        ))}

        {allowCustom && (
          <label
            className={cn("grid place-items-center flex-none rounded-full border-[2px] border-solid border-transparent shadow-[0_0_0_1px_color-mix(in_srgb,_var(--text)_12%,_transparent)] text-[color:#fff] cursor-pointer p-0 [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] hover:[transform:scale(1.08)] focus-visible:outline-none focus-visible:shadow-ring aria-checked:shadow-[0_0_0_2px_var(--surface),_0_0_0_4px_currentColor]", "bg-surface border border-dashed border-border-strong text-text-3 shadow-none hover:border-accent hover:text-accent", square && "rounded-sm")}
            style={{ width: size, height: size }}
            title="Eigen kleur"
          >
            <Icon name="plus" size={Math.max(12, size * 0.45)} />
            <input
              type="color"
              className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
            />
          </label>
        )}
      </div>
    );
  }
);
