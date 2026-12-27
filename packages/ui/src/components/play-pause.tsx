"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface PlayPauseProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "soft" | "ghost";
  /** Labels voor schermlezers: [afspelen, pauzeren]. */
  labels?: [string, string];
}

/**
 * PlayPause — ronde afspeelknop waarvan het driehoekje vloeiend in twee pauzestreepjes
 * verandert (en terug).
 */
export const PlayPause = React.forwardRef<HTMLButtonElement, PlayPauseProps>(function PlayPause(
  { playing, defaultPlaying = false, onPlayingChange, size = "md", variant = "solid", labels = ["Afspelen", "Pauzeren"], className, onClick, ...rest },
  ref
) {
  const [eigen, setEigen] = React.useState(defaultPlaying);
  const aan = playing ?? eigen;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={aan ? labels[1] : labels[0]}
      className={cn("lui-playpause", className)}
      data-size={size}
      data-variant={variant}
      data-playing={aan ? "" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (playing === undefined) setEigen(!aan);
        onPlayingChange?.(!aan);
      }}
      {...rest}
    >
      <span className="lui-playpause-icon" aria-hidden="true">
        <i />
        <i />
      </span>
    </button>
  );
});
