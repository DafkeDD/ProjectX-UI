"use client";
import * as React from "react";
import { cn } from "./tw";

export interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximale kanteling in graden. */
  max?: number;
  /** Hoeveel de kaart naar voren komt tijdens het kantelen (1 = niet). */
  scale?: number;
}

/**
 * TiltCard — een kaart die in 3D meekantelt met de muis of vinger en daarna terugveert.
 * Alleen kanteling en schaduw: geen glans, geen spiegeling, geen verloop.
 */
export const TiltCard = React.forwardRef<HTMLDivElement, TiltCardProps>(function TiltCard(
  { max = 12, scale = 1.03, className, style, children, onPointerMove, onPointerLeave, ...rest },
  ref
) {
  const [kant, setKant] = React.useState<{ x: number; y: number } | null>(null);
  return (
    <div className={cn("inline-block [perspective:700px]", className)} style={style}>
      <div
        ref={ref}
        className="relative [transform-style:preserve-3d] [transform:rotateX(var(--lui-tilt-x,_0deg))_rotateY(var(--lui-tilt-y,_0deg))_scale(var(--lui-tilt-s,_1))] [transition:transform_var(--dur-slow)_var(--ease-pop),_box-shadow_var(--dur-slow)_var(--ease)] shadow-sm rounded-xl [will-change:transform] data-[active]:[transition:transform_80ms_linear,_box-shadow_var(--dur)_var(--ease)] data-[active]:shadow-md motion-reduce:[transform:none]! motion-reduce:[transition:box-shadow_var(--dur)_var(--ease)]"
        data-active={kant ? "" : undefined}
        style={{
          ["--lui-tilt-x" as string]: `${kant ? kant.x : 0}deg`,
          ["--lui-tilt-y" as string]: `${kant ? kant.y : 0}deg`,
          ["--lui-tilt-s" as string]: kant ? scale : 1,
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (event.pointerType === "touch" && event.buttons === 0) return;
          const r = event.currentTarget.getBoundingClientRect();
          const px = (event.clientX - r.left) / r.width - 0.5;
          const py = (event.clientY - r.top) / r.height - 0.5;
          setKant({ x: +(-py * 2 * max).toFixed(2), y: +(px * 2 * max).toFixed(2) });
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setKant(null);
        }}
        {...rest}
      >
        {children}
      </div>
    </div>
  );
});
