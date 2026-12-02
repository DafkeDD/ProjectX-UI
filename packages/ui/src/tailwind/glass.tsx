import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_GLASS_PAD: Record<string, string> = {
  "none": "p-0",
  "sm": "p-[12px]",
  "md": "p-[18px]",
  "lg": "p-[26px]",
};

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Hoe sterk de achtergrond vervaagt, in px. */
  blur?: number;
  /** Binnenruimte. */
  padding?: "none" | "sm" | "md" | "lg";
  /** Komt iets omhoog bij hover, voor klikbare panelen. */
  interactive?: boolean;
}

/**
 * GlassPanel — doorschijnend paneel met vervaagde achtergrond (glassmorphism).
 * Werkt het best boven een kleurrijke of fotografische achtergrond.
 */
export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(function GlassPanel(
  { blur, padding = "md", interactive, className, style, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn("relative min-w-0 rounded-2xl bg-[color:color-mix(in_srgb,_var(--surface)_58%,_transparent)] border border-solid border-[color:color-mix(in_srgb,_var(--text)_10%,_transparent)] shadow-[var(--sh-lg),_inset_0_1px_0_color-mix(in_srgb,_white_10%,_transparent)] [backdrop-filter:blur(var(--lui-glass-blur,_22px))_saturate(150%)] text-text", `${KLASSEN_GLASS_PAD[String(padding)] ?? ""}`, interactive && "[transition:transform_var(--dur)_var(--ease-out),_box-shadow_var(--dur)_var(--ease-out)] hover:[transform:translateY(-3px)] hover:shadow-[var(--sh-xl),_inset_0_1px_0_color-mix(in_srgb,_white_12%,_transparent)] motion-reduce:[transition:none] motion-reduce:[transform:none] motion-reduce:hover:[transition:none] motion-reduce:hover:[transform:none]", className)}
      style={blur === undefined ? style : ({ ...style, ["--lui-glass-blur" as string]: `${blur}px` } as React.CSSProperties)}
      {...rest}
    />
  );
});
