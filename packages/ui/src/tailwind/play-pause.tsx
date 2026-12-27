"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("ui-playpause [--lui-pp:48px] inline-grid place-items-center w-[var(--lui-pp)] h-[var(--lui-pp)] rounded-full border-0 p-0 bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur),_transform_var(--dur-fast)_var(--ease-out)] data-[size=sm]:[--lui-pp:34px] data-[size=lg]:[--lui-pp:64px] hover:bg-accent-hover active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring data-[variant=soft]:bg-accent-tint data-[variant=soft]:text-accent [&[data-variant='soft']:hover]:bg-accent-tint-2 data-[variant=ghost]:bg-transparent data-[variant=ghost]:text-text data-[variant=ghost]:border data-[variant=ghost]:border-solid data-[variant=ghost]:border-border [&[data-variant='ghost']:hover]:bg-surface-2", className)}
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
      <span className="relative w-[38%] h-[38%] [transform:translateX(8%)] [transition:transform_var(--dur)_var(--ease-out)] [&>i]:absolute [&>i]:top-0 [&>i]:bottom-0 [&>i]:w-[51%] [&>i]:bg-current [&>i]:[transition:clip-path_var(--dur)_var(--ease-out)] [&>i:first-child]:left-0 [&>i:first-child]:[clip-path:polygon(0_0,_100%_25%,_100%_75%,_0_100%)] [&>i:last-child]:right-0 [&>i:last-child]:[clip-path:polygon(0_25%,_100%_50%,_100%_50%,_0_75%)] [.ui-playpause[data-playing]_&]:[transform:none] [.ui-playpause[data-playing]_&]:[&>i:first-child]:[clip-path:polygon(8%_0,_70%_0,_70%_100%,_8%_100%)] [.ui-playpause[data-playing]_&]:[&>i:last-child]:[clip-path:polygon(30%_0,_92%_0,_92%_100%,_30%_100%)] motion-reduce:[transition:none] motion-reduce:[&>i]:[transition:none]" aria-hidden="true">
        <i />
        <i />
      </span>
    </button>
  );
});
