"use client";
import * as React from "react";
import { cn } from "./tw";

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
    <div ref={ref} className={cn("w-full overflow-x-auto", className)} {...rest}>
      <div role="grid" aria-label={label} className="grid gap-[4px] min-w-[max-content]" style={{ "--n": days.length } as React.CSSProperties}>
        <div role="row" className="grid grid-cols-[130px_repeat(var(--n),_minmax(40px,_1fr))] gap-[4px] items-center [&>span]:grid">
          <span role="columnheader" className="" />
          {days.map((d, i) => <span key={i} role="columnheader" className="text-center text-[11.5px] font-semibold text-text-3 pb-[2px]">{d}</span>)}
        </div>
        {people.map((p, pi) => {
          const cap = p.capacity ?? capacity;
          return (
            <div role="row" key={p.id} className="grid grid-cols-[130px_repeat(var(--n),_minmax(40px,_1fr))] gap-[4px] items-center [&>span]:grid">
              <span role="rowheader" className="grid min-w-0 pr-[8px] [&_strong]:text-[13px] [&_strong]:whitespace-nowrap [&_strong]:overflow-hidden [&_strong]:text-ellipsis [&_small]:text-[11px] [&_small]:text-text-3">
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
                      className="h-[34px] border-0 rounded-sm bg-surface-2 text-text-3 text-[12px] font-semibold tabular-nums cursor-pointer [transition:background_var(--dur),_color_var(--dur),_transform_var(--dur-fast)_var(--ease-out)] hover:[transform:scale(1.06)] focus-visible:outline-none focus-visible:shadow-ring data-[level=low]:bg-accent-tint data-[level=low]:text-accent-active data-[level=mid]:bg-accent-tint-2 data-[level=mid]:text-accent-active data-[level=full]:bg-accent data-[level=full]:text-accent-fg data-[level=over]:bg-red data-[level=over]:text-[color:#fff] data-[selected]:shadow-[0_0_0_2px_var(--surface),_0_0_0_4px_var(--text)] motion-reduce:[transition:none] motion-reduce:hover:[transform:none]"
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
