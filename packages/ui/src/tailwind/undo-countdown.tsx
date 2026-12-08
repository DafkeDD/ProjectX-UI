"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface UndoCountdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Wat er verwijderd wordt, bv. "Report.pdf". */
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** Seconden om ongedaan te maken. */
  duration?: number;
  /** Na het aftellen: nu echt verwijderen. */
  onDelete?: () => void;
  onUndo?: () => void;
  deleteLabel?: string;
  deletedLabel?: React.ReactNode;
  undoLabel?: string;
}

type Stand = "idle" | "counting" | "gone";

/**
 * UndoCountdown — rij met een prullenbak. Na een klik telt een ringetje af ("Verwijderd ·
 * Ongedaan maken"); pas als het op nul staat, wordt het echt verwijderd en klapt de rij weg.
 */
export const UndoCountdown = React.forwardRef<HTMLDivElement, UndoCountdownProps>(function UndoCountdown(
  {
    label,
    icon,
    duration = 5,
    onDelete,
    onUndo,
    deleteLabel = "Verwijderen",
    deletedLabel = "Verwijderd",
    undoLabel = "Ongedaan maken",
    className,
    style,
    ...rest
  },
  ref
) {
  const [stand, setStand] = React.useState<Stand>("idle");
  const [over, setOver] = React.useState(duration);
  const undoRef = React.useRef<HTMLButtonElement>(null);
  const prulRef = React.useRef<HTMLButtonElement>(null);
  const terug = React.useRef(false);

  React.useEffect(() => {
    if (stand !== "counting") return;
    if (over <= 0) {
      setStand("gone");
      onDelete?.();
      return;
    }
    const id = window.setTimeout(() => setOver((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
    // onDelete hoort niet in de afhankelijkheden: een nieuwe functie mag het aftellen niet herstarten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stand, over]);

  React.useEffect(() => {
    if (stand === "counting") undoRef.current?.focus();
    if (stand === "idle" && terug.current) {
      terug.current = false;
      prulRef.current?.focus();
    }
  }, [stand]);

  return (
    <div
      ref={ref}
      className={cn("ui-undo grid grid-rows-[1fr] w-full [transition:grid-template-rows_var(--dur-slow)_var(--ease),_opacity_var(--dur-slow)_var(--ease),_margin_var(--dur-slow)_var(--ease)] data-[state=gone]:grid-rows-[0fr] data-[state=gone]:opacity-[0] motion-reduce:[transition:none]", className)}
      data-state={stand}
      style={{ ...style, ["--lui-undo-d" as string]: `${duration}s` }}
      {...rest}
    >
      <div className="min-h-0 overflow-hidden flex items-center gap-[10px] p-[8px_8px_8px_12px] border border-solid border-border rounded-lg bg-surface-2 [.ui-undo[data-state='gone']_&]:pt-0 [.ui-undo[data-state='gone']_&]:pb-0 [.ui-undo[data-state='gone']_&]:border-[0]">
        {stand === "idle" ? (
          <>
            {icon !== null && <span className="grid place-items-center text-text-2 flex-none" aria-hidden="true">{icon ?? <Icon name="file" size={17} />}</span>}
            <span className="flex-1 min-w-0 text-sm font-semibold text-text overflow-hidden text-ellipsis whitespace-nowrap">{label}</span>
            <button
              ref={prulRef}
              type="button"
              className="flex-none grid place-items-center w-[32px] h-[32px] p-0 border-0 rounded-md bg-transparent text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-[color:color-mix(in_srgb,_var(--red)_12%,_transparent)] hover:text-red focus-visible:outline-none focus-visible:shadow-ring"
              aria-label={`${deleteLabel}: ${typeof label === "string" ? label : ""}`.replace(/: $/, "")}
              onClick={() => {
                setOver(duration);
                setStand("counting");
              }}
            >
              <Icon name="trash" size={16} />
            </button>
          </>
        ) : (
          <>
            <span className="relative flex-none grid place-items-center w-[32px] h-[32px] [animation:lui-undo-in_.3s_var(--ease-pop)] [&_svg]:absolute [&_svg]:inset-0 [&_svg]:[transform:rotate(-90deg)] [&_circle]:[fill:none] [&_circle]:stroke-accent [&_circle]:[stroke-width:3] [&_circle]:[stroke-linecap:round] [&_circle]:[stroke-dasharray:1] [&_circle]:[stroke-dashoffset:0] [&_circle]:[animation:lui-undo-tel_var(--lui-undo-d,_5s)_linear_forwards] motion-reduce:[animation:none]" aria-hidden="true">
              <svg viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" pathLength={1} />
              </svg>
              <span className="text-[12.5px] font-[750] tabular-nums text-text">{Math.max(0, over)}</span>
            </span>
            <span className="flex-1 min-w-0 text-sm overflow-hidden text-ellipsis whitespace-nowrap text-text-2 font-[550] [animation:lui-undo-in_.3s_var(--ease-out)] motion-reduce:[animation:none]" role="status">
              {deletedLabel}
            </span>
            <button
              ref={undoRef}
              type="button"
              className="focus-visible:outline-none focus-visible:shadow-ring flex-none h-[32px] py-0 px-[12px] border-0 rounded-md bg-transparent text-accent-active text-sm font-bold cursor-pointer hover:bg-accent-tint"
              onClick={() => {
                terug.current = true;
                setStand("idle");
                onUndo?.();
              }}
              disabled={stand === "gone"}
            >
              {undoLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
});
