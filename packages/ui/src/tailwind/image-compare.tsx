"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";

export interface ImageCompareProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Afbeelding links of onder de schuif. */
  before: string;
  /** Afbeelding rechts of boven de schuif. */
  after: string;
  beforeAlt?: string;
  afterAlt?: string;
  /** Labeltjes in de hoeken. */
  beforeLabel?: React.ReactNode;
  afterLabel?: React.ReactNode;
  /** Positie van de schuif, 0 tot 100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Verticaal vergelijken in plaats van horizontaal. */
  vertical?: boolean;
  /** Verhouding van het kader, bv. 16 / 9. */
  aspectRatio?: number;
  /** Meeschuiven zodra de muis over de afbeelding gaat, zonder klikken. */
  hoverToMove?: boolean;
}

/**
 * ImageCompare — twee afbeeldingen over elkaar met een schuif ertussen.
 * De schuif is een echte slider: pijltjes verplaatsen hem, Home en End
 * springen naar de uiteinden.
 */
export const ImageCompare = React.forwardRef<HTMLDivElement, ImageCompareProps>(function ImageCompare(
  {
    before,
    after,
    beforeAlt = "",
    afterAlt = "",
    beforeLabel,
    afterLabel,
    value,
    defaultValue = 50,
    onValueChange,
    vertical,
    aspectRatio = 16 / 9,
    hoverToMove,
    className,
    ...rest
  },
  ref
) {
  const [positie, setPositie] = useControllableState<number>({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const kader = React.useRef<HTMLDivElement>(null);
  const sleept = React.useRef(false);

  const meet = (clientX: number, clientY: number) => {
    const el = kader.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const deel = vertical
      ? (clientY - rect.top) / rect.height
      : (clientX - rect.left) / rect.width;
    setPositie(Math.min(Math.max(deel * 100, 0), 100));
  };

  const opToets = (event: React.KeyboardEvent) => {
    const stap = event.shiftKey ? 10 : 2;
    const acties: Record<string, number | "min" | "max"> = {
      ArrowRight: stap,
      ArrowUp: stap,
      ArrowLeft: -stap,
      ArrowDown: -stap,
      Home: "min",
      End: "max",
    };
    const actie = acties[event.key];
    if (actie === undefined) return;
    event.preventDefault();
    if (actie === "min") setPositie(0);
    else if (actie === "max") setPositie(100);
    else setPositie(Math.min(Math.max(positie + actie, 0), 100));
  };

  const richting = vertical ? "insetBlockStart" : "insetInlineStart";

  return (
    <div
      ref={ref}
      className={cn("w-full", vertical && "ui-compare-vertical", className)}
      {...rest}
    >
      <div
        ref={kader}
        className="relative w-full overflow-hidden border border-solid border-border rounded-md bg-surface-2 [touch-action:none] select-none [cursor:ew-resize] [.ui-compare-vertical_&]:[cursor:ns-resize]"
        style={{ aspectRatio: String(aspectRatio) }}
        onPointerDown={(event) => {
          sleept.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          meet(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (sleept.current || hoverToMove) meet(event.clientX, event.clientY);
        }}
        onPointerUp={() => (sleept.current = false)}
        onPointerCancel={() => (sleept.current = false)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={beforeAlt} className="absolute inset-0 w-full h-full object-cover block pointer-events-none" draggable={false} />

        <div
          className="absolute inset-0"
          style={{
            clipPath: vertical
              ? `inset(${positie}% 0 0 0)`
              : `inset(0 0 0 ${positie}%)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={after} alt={afterAlt} className="absolute inset-0 w-full h-full object-cover block pointer-events-none" draggable={false} />
        </div>

        {beforeLabel && <span className="absolute z-[2] py-[3px] px-[9px] rounded-full bg-[color:rgba(2,_6,_23,_.62)] text-[color:#fff] text-[11.5px] font-semibold pointer-events-none data-[side=before]:[inset-block-end:10px] data-[side=before]:start-[10px] data-[side=after]:[inset-block-end:10px] data-[side=after]:end-[10px]" data-side="before">{beforeLabel}</span>}
        {afterLabel && <span className="absolute z-[2] py-[3px] px-[9px] rounded-full bg-[color:rgba(2,_6,_23,_.62)] text-[color:#fff] text-[11.5px] font-semibold pointer-events-none data-[side=before]:[inset-block-end:10px] data-[side=before]:start-[10px] data-[side=after]:[inset-block-end:10px] data-[side=after]:end-[10px]" data-side="after">{afterLabel}</span>}

        <div className="absolute z-[3] [inset-block:0] w-[2px] [transform:translateX(-1px)] bg-[color:rgba(255,_255,_255,_.9)] shadow-[0_0_0_1px_rgba(2,_6,_23,_.25)] [.ui-compare-vertical_&]:[inset-block:auto] [.ui-compare-vertical_&]:[inset-inline:0] [.ui-compare-vertical_&]:h-[2px] [.ui-compare-vertical_&]:w-auto [.ui-compare-vertical_&]:[transform:translateY(-1px)]" style={{ [richting]: `${positie}%` } as React.CSSProperties}>
          <button
            type="button"
            className="absolute top-[50%] left-[50%] [transform:translate(-50%,_-50%)] grid place-items-center w-[34px] h-[34px] p-0 border-[2px] border-solid border-[color:#fff] rounded-full bg-[color:rgba(2,_6,_23,_.5)] text-[color:#fff] [cursor:inherit] shadow-md focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-[3px]"
            role="slider"
            aria-label="Vergelijken"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(positie)}
            aria-orientation={vertical ? "vertical" : "horizontal"}
            onKeyDown={opToets}
          >
            <span className="w-[12px] h-[12px] [background:linear-gradient(#fff,_#fff)_center_left_/_3px_12px_no-repeat,_linear-gradient(#fff,_#fff)_center_right_/_3px_12px_no-repeat] [.ui-compare-vertical_&]:[transform:rotate(90deg)]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
});
