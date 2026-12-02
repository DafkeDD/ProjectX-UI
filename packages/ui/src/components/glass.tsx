import * as React from "react";
import { cn } from "../lib/cn";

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
      className={cn("lui-glass", `lui-glass-pad-${padding}`, interactive && "lui-glass-interactive", className)}
      style={blur === undefined ? style : ({ ...style, ["--lui-glass-blur" as string]: `${blur}px` } as React.CSSProperties)}
      {...rest}
    />
  );
});
