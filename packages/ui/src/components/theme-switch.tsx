"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface ThemeSwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children" | "value" | "defaultValue"> {
  /** `true` = donker. Koppel hem aan useTheme() voor het echte thema. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (dark: boolean) => void;
  lightLabel?: React.ReactNode;
  darkLabel?: React.ReactNode;
  /** Kleine titel boven de schakelaar: [licht, donker], bv. ["Dag", "Nacht"]. */
  caption?: [React.ReactNode, React.ReactNode];
  /** Naam voor schermlezers. */
  label?: string;
  size?: "md" | "lg";
}

/**
 * ThemeSwitch — grote schakelaar tussen licht en donker. Overdag staat de zon links op een
 * warme baan; 's nachts schuift de maan naar rechts op een donkere baan met sterren.
 */
export const ThemeSwitch = React.forwardRef<HTMLButtonElement, ThemeSwitchProps>(function ThemeSwitch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    lightLabel = "Licht",
    darkLabel = "Donker",
    caption,
    label = "Donkere modus",
    size = "md",
    className,
    onClick,
    ...rest
  },
  ref
) {
  const [dark, setDark] = useControllableState<boolean>({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange });

  const knop = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      data-state={dark ? "dark" : "light"}
      className={cn("lui-themeswitch", size === "lg" && "lui-themeswitch-lg", !caption && className)}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setDark(!dark);
      }}
    >
      <span className="lui-themeswitch-stars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span className="lui-themeswitch-text lui-themeswitch-text-light" aria-hidden="true">{lightLabel}</span>
      <span className="lui-themeswitch-text lui-themeswitch-text-dark" aria-hidden="true">{darkLabel}</span>
      <span className="lui-themeswitch-knob" aria-hidden="true">
        <Icon name="sun" size={22} className="lui-themeswitch-sun" />
        <Icon name="moon" size={20} className="lui-themeswitch-moon" />
      </span>
    </button>
  );

  if (!caption) return knop;
  return (
    <span className={cn("lui-themeswitch-wrap", className)}>
      <span className="lui-themeswitch-caption" aria-hidden="true">{dark ? caption[1] : caption[0]}</span>
      {knop}
    </span>
  );
});
