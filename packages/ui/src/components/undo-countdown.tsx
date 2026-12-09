"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-undo", className)}
      data-state={stand}
      style={{ ...style, ["--lui-undo-d" as string]: `${duration}s` }}
      {...rest}
    >
      <div className="lui-undo-inner">
        {stand === "idle" ? (
          <>
            {icon !== null && <span className="lui-undo-icon" aria-hidden="true">{icon ?? <Icon name="file" size={17} />}</span>}
            <span className="lui-undo-label">{label}</span>
            <button
              ref={prulRef}
              type="button"
              className="lui-undo-trash"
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
            <span className="lui-undo-ring" aria-hidden="true">
              <svg viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" pathLength={1} />
              </svg>
              <span className="lui-undo-sec">{Math.max(0, over)}</span>
            </span>
            <span className="lui-undo-label lui-undo-deleted" role="status">
              {deletedLabel}
            </span>
            <button
              ref={undoRef}
              type="button"
              className="lui-undo-btn"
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
