"use client";
import * as React from "react";
import { cn } from "./tw";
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
      className={cn("ui-themeswitch [--lui-ts-w:168px] [--lui-ts-h:60px] [--lui-ts-knob:48px] relative overflow-hidden flex-none w-[var(--lui-ts-w)] h-[var(--lui-ts-h)] p-0 border border-solid border-amber-border rounded-full cursor-pointer bg-[color:color-mix(in_srgb,_var(--amber)_16%,_var(--surface))] shadow-[var(--sh-sm),_inset_0_1px_3px_color-mix(in_srgb,_var(--text)_8%,_transparent)] text-md font-[650] text-text [transition:background_var(--dur-slow)_var(--ease),_border-color_var(--dur-slow)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring data-[state=dark]:bg-[color:var(--sidebar-ink)] data-[state=dark]:border-[color:var(--sidebar-ink-border)] data-[state=dark]:text-[color:var(--sidebar-ink-text)] motion-reduce:[transition:none]! motion-reduce:[&_*]:[transition:none]!", size === "lg" && "[--lui-ts-w:210px] [--lui-ts-h:72px] [--lui-ts-knob:58px] text-lg", !caption && className)}
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setDark(!dark);
      }}
    >
      <span className="absolute inset-0 pointer-events-none [&_i]:absolute [&_i]:w-[3px] [&_i]:h-[3px] [&_i]:rounded-full [&_i]:bg-[color:var(--sidebar-ink-strong)] [&_i]:opacity-[0] [&_i]:[transform:scale(0)] [&_i]:[transition:opacity_var(--dur-slow)_var(--ease),_transform_var(--dur-slow)_var(--ease-pop)] [&_i:nth-child(1)]:left-[16%] [&_i:nth-child(1)]:top-[24%] [&_i:nth-child(2)]:left-[30%] [&_i:nth-child(2)]:top-[70%] [&_i:nth-child(2)]:w-[2px] [&_i:nth-child(2)]:h-[2px] [&_i:nth-child(3)]:left-[44%] [&_i:nth-child(3)]:top-[30%] [&_i:nth-child(3)]:w-[2px] [&_i:nth-child(3)]:h-[2px] [&_i:nth-child(4)]:left-[22%] [&_i:nth-child(4)]:top-[80%] [.ui-themeswitch[data-state='dark']_&]:[&_i]:opacity-[.8] [.ui-themeswitch[data-state='dark']_&]:[&_i]:[transform:none] [.ui-themeswitch[data-state='dark']_&]:[&_i:nth-child(2)]:[transition-delay:80ms] [.ui-themeswitch[data-state='dark']_&]:[&_i:nth-child(3)]:[transition-delay:160ms] [.ui-themeswitch[data-state='dark']_&]:[&_i:nth-child(4)]:[transition-delay:240ms]" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span className="absolute top-[50%] [transform:translateY(-50%)] whitespace-nowrap [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease)] right-[22px] [.ui-themeswitch[data-state='dark']_&]:opacity-[0] [.ui-themeswitch[data-state='dark']_&]:[transform:translate(12px,_-50%)]" aria-hidden="true">{lightLabel}</span>
      <span className="absolute top-[50%] whitespace-nowrap [transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease)] left-[22px] opacity-[0] [transform:translate(-12px,_-50%)] text-[color:var(--sidebar-ink-strong)] [.ui-themeswitch[data-state='dark']_&]:opacity-[1] [.ui-themeswitch[data-state='dark']_&]:[transform:translateY(-50%)]" aria-hidden="true">{darkLabel}</span>
      <span className="absolute top-[50%] left-[calc((var(--lui-ts-h)_-_var(--lui-ts-knob))_/_2_-_1px)] grid place-items-center w-[var(--lui-ts-knob)] h-[var(--lui-ts-knob)] rounded-full bg-surface shadow-md [transform:translateY(-50%)] [transition:transform_var(--dur-slow)_var(--ease-pop),_background_var(--dur-slow)_var(--ease)] [&>svg]:[grid-area:1_/_1] [&>svg]:[transition:opacity_var(--dur)_var(--ease),_transform_var(--dur-slow)_var(--ease-pop)] [.ui-themeswitch[data-state='dark']_&]:[transform:translate(calc(var(--lui-ts-w)_-_var(--lui-ts-h)),_-50%)] [.ui-themeswitch[data-state='dark']_&]:bg-[color:var(--sidebar-ink-2)]" aria-hidden="true">
        <Icon name="sun" size={22} className="text-amber [.ui-themeswitch[data-state='dark']_&]:opacity-[0] [.ui-themeswitch[data-state='dark']_&]:[transform:rotate(90deg)_scale(.5)]" />
        <Icon name="moon" size={20} className="text-[color:var(--sidebar-ink-strong)] opacity-[0] [transform:rotate(-60deg)_scale(.5)] [.ui-themeswitch[data-state='dark']_&]:opacity-[1] [.ui-themeswitch[data-state='dark']_&]:[transform:none]" />
      </span>
    </button>
  );

  if (!caption) return knop;
  return (
    <span className={cn("inline-flex flex-col items-center gap-[10px]", className)}>
      <span className="text-sm font-[550] text-text-3 tracking-[.01em]" aria-hidden="true">{dark ? caption[1] : caption[0]}</span>
      {knop}
    </span>
  );
});
