"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export interface WorkloadPerson {
  id: string;
  name: string;
  /** Rol of extra info onder de naam. */
  role?: React.ReactNode;
  /** Uren per dag, één getal per kolom. */
  hours: number[];
  /** Uren per dag die deze persoon aankan (standaard capacity van het raster). */
  capacity?: number;
}

export interface WorkloadCell {
  person: WorkloadPerson;
  day: number;
  hours: number;
}

export interface WorkloadGridProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  people: WorkloadPerson[];
  /** Kolomkoppen, bv. ["ma 12", "di 13", …]. */
  days: React.ReactNode[];
  capacity?: number;
  selected?: { person: string; day: number } | null;
  onSelect?: (cell: WorkloadCell) => void;
  /** Naam voor schermlezers. */
  label?: string;
  format?: (hours: number) => string;
}

/**
 * WorkloadGrid — wie heeft hoeveel werk per dag: een raster met per persoon en dag het aantal
 * uren. Rustig is lichtgrijs, vol is de accentkleur, overboekt kleurt rood. Klik een vakje om
 * te zien wat erin zit.
 */
export const WorkloadGrid = React.forwardRef<HTMLDivElement, WorkloadGridProps>(function WorkloadGrid(
  { people, days, capacity = 8, selected, onSelect, label = "Werklast", format = (h) => (h ? String(Math.round(h * 10) / 10) : "–"), className, ...rest },
  ref
) {
  const knoppen = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const focus = (p: number, d: number) => {
    const pp = Math.max(0, Math.min(people.length - 1, p));
    const dd = Math.max(0, Math.min(days.length - 1, d));
    knoppen.current.get(`${pp}:${dd}`)?.focus();
  };
  return (
    <div ref={ref} className={cn("lui-workload", className)} {...rest}>
      <div role="grid" aria-label={label} className="lui-workload-grid" style={{ "--n": days.length } as React.CSSProperties}>
        <div role="row" className="lui-workload-row">
          <span role="columnheader" className="lui-workload-corner" />
          {days.map((d, i) => <span key={i} role="columnheader" className="lui-workload-day">{d}</span>)}
        </div>
        {people.map((p, pi) => {
          const cap = p.capacity ?? capacity;
          return (
            <div role="row" key={p.id} className="lui-workload-row">
              <span role="rowheader" className="lui-workload-person">
                <strong>{p.name}</strong>
                {p.role ? <small>{p.role}</small> : null}
              </span>
              {days.map((_, di) => {
                const h = p.hours[di] ?? 0;
                const deel = cap > 0 ? h / cap : 0;
                const niveau = h === 0 ? "free" : deel > 1 ? "over" : deel >= 0.75 ? "full" : deel >= 0.4 ? "mid" : "low";
                const isSel = selected?.person === p.id && selected.day === di;
                return (
                  <span role="gridcell" key={di} aria-selected={onSelect ? isSel : undefined}>
                    <button
                      ref={(el) => { if (el) knoppen.current.set(`${pi}:${di}`, el); else knoppen.current.delete(`${pi}:${di}`); }}
                      type="button"
                      className="lui-workload-cell"
                      data-level={niveau}
                      data-selected={isSel ? "" : undefined}
                      tabIndex={(selected ? isSel : pi === 0 && di === 0) ? 0 : -1}
                      aria-label={`${p.name}, ${typeof days[di] === "string" ? days[di] : `dag ${di + 1}`}: ${h} van ${cap} uur`}
                      onClick={() => onSelect?.({ person: p, day: di, hours: h })}
                      onKeyDown={(e) => {
                        const zet: Record<string, [number, number]> = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
                        const r = zet[e.key];
                        if (!r) return;
                        e.preventDefault();
                        focus(pi + r[0], di + r[1]);
                      }}
                    >
                      {format(h)}
                    </button>
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
});
