"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon, type IconName } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_ALERT: Record<string, string> = {
  "dialog": "p-[24px]",
  "dialog-body": "flex gap-[14px] items-start",
  "dialog-icon": "grid place-items-center flex-none w-[38px] h-[38px] rounded-full bg-accent-tint text-accent [animation:lui-alert-icon-in_.45s_var(--ease-pop)_.06s_both] [&_svg]:[animation:lui-alert-glyph_.5s_var(--ease-pop)_.2s_both]",
  "dialog-icon-danger": "bg-red-tint text-red [animation:lui-alert-icon-in_.45s_var(--ease-pop)_.06s_both,_lui-ring-pulse_1s_var(--ease-out)_.4s_2]",
  "dialog-text": "[&>*]:[animation:lui-rise_.32s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:40ms] [&>:nth-child(n+3)]:[animation-delay:80ms] min-w-0",
  "dialog-title": "text-lg font-[650] tracking-[-0.01em] text-text leading-[1.3]",
  "dialog-description": "mt-[6px] text-[13.5px] leading-[1.55] text-text-3",
  "dialog-actions": "flex justify-end gap-[8px] mt-[22px] max-[480px]:flex-col-reverse max-[480px]:[&>*]:w-full",
  "accent": "[--lui-alert-color:var(--accent)] [--lui-alert-bg:var(--accent-tint)] [--lui-alert-border:var(--accent-border)]",
  "green": "[--lui-alert-color:var(--green)] [--lui-alert-bg:var(--green-tint)] [--lui-alert-border:var(--green-border)]",
  "amber": "ui-alert-amber [--lui-alert-color:var(--amber)] [--lui-alert-bg:var(--amber-tint)] [--lui-alert-border:var(--amber-border)]",
  "red": "ui-alert-red [--lui-alert-color:var(--red)] [--lui-alert-bg:var(--red-tint)] [--lui-alert-border:var(--red-border)]",
  "blue": "[--lui-alert-color:var(--blue)] [--lui-alert-bg:var(--blue-tint)] [--lui-alert-border:var(--blue-border)]",
  "icon": "inline-flex flex-none text-[color:var(--lui-alert-color)] mt-[1px] [animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both] [.ui-alert-red_&]:[animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both,_lui-alert-wiggle_.6s_var(--ease)_.6s_both] [.ui-alert-amber_&]:[animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both,_lui-alert-wiggle_.6s_var(--ease)_.6s_both]",
  "body": "flex-1 min-w-0 flex flex-col gap-[4px]",
  "title": "text-[13.5px] font-[650] text-text leading-[1.35]",
  "text": "text-[13.5px] text-text-2 leading-[1.55]",
  "action": "flex gap-[9px] mt-[6px]",
  "close": "flex-none grid place-items-center w-[24px] h-[24px] border-0 bg-transparent text-text-3 rounded-xs cursor-pointer hover:bg-[color:color-mix(in_srgb,_var(--text-3)_14%,_transparent)] hover:text-text [transition:background_var(--dur-fast),_color_var(--dur-fast),_transform_var(--dur)_var(--ease-pop)] hover:[transform:rotate(90deg)] focus-visible:outline-none focus-visible:shadow-ring",
};

export type AlertTone = "neutral" | "accent" | "green" | "amber" | "red" | "blue";

const TONE_ICON: Record<AlertTone, IconName> = {
  neutral: "info",
  accent: "sparkles",
  green: "checkCircle",
  amber: "alert",
  red: "alertCircle",
  blue: "info",
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: AlertTone;
  title?: React.ReactNode;
  /** Eigen icoon; `null` verbergt het icoon. */
  icon?: React.ReactNode | null;
  /** Toont een sluitknop. */
  onDismiss?: () => void;
  /** Knoppen of links onderaan. */
  action?: React.ReactNode;
}

/** Alert — inline melding met toon, titel en optionele actie. */
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { tone = "neutral", title, icon, onDismiss, action, className, children, ...rest },
  ref
) {
  return (
    <div ref={ref} role="alert" className={cn("[--lui-alert-color:var(--text-2)] [--lui-alert-bg:var(--surface-2)] [--lui-alert-border:var(--border)] flex items-start gap-[12px] py-[14px] px-[15px] bg-[color:var(--lui-alert-bg)] border border-solid border-[color:var(--lui-alert-border)] rounded-md [animation:lui-alert-in_.38s_var(--ease-out)_both]", `${KLASSEN_ALERT[String(tone)] ?? ""}`, className)} {...rest}>
      {icon !== null && (
        <span className="inline-flex flex-none text-[color:var(--lui-alert-color)] mt-[1px] [animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both] [.ui-alert-red_&]:[animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both,_lui-alert-wiggle_.6s_var(--ease)_.6s_both] [.ui-alert-amber_&]:[animation:lui-alert-icon_.55s_var(--ease-pop)_.08s_both,_lui-alert-wiggle_.6s_var(--ease)_.6s_both]">{icon ?? <Icon name={TONE_ICON[tone]} size={17} />}</span>
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        {title && <div className="text-[13.5px] font-[650] text-text leading-[1.35]">{title}</div>}
        {children && <div className="text-[13.5px] text-text-2 leading-[1.55]">{children}</div>}
        {action && <div className="flex gap-[9px] mt-[6px]">{action}</div>}
      </div>
      {onDismiss && (
        <button type="button" className="flex-none grid place-items-center w-[24px] h-[24px] border-0 bg-transparent text-text-3 rounded-xs cursor-pointer hover:bg-[color:color-mix(in_srgb,_var(--text-3)_14%,_transparent)] hover:text-text [transition:background_var(--dur-fast),_color_var(--dur-fast),_transform_var(--dur)_var(--ease-pop)] hover:[transform:rotate(90deg)] focus-visible:outline-none focus-visible:shadow-ring" aria-label="Sluiten" onClick={onDismiss}>
          <Icon name="x" size={15} />
        </button>
      )}
    </div>
  );
});
