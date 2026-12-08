"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface SortableItem {
  id: string;
  label: React.ReactNode;
  /** Kleine tekst rechts, bv. een datum. */
  meta?: React.ReactNode;
}

export interface SortableListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onChange" | "defaultValue"> {
  items?: SortableItem[];
  defaultItems?: SortableItem[];
  onItemsChange?: (items: SortableItem[]) => void;
  /** Teksten voor schermlezers. {label}, {pos} en {total} worden ingevuld. */
  texts?: Partial<SortableListTexts>;
  "aria-label"?: string;
}

export interface SortableListTexts {
  handle: string;
  lifted: string;
  moved: string;
  dropped: string;
  cancelled: string;
}

const NL: SortableListTexts = {
  handle: "{label} verplaatsen",
  lifted: "{label} opgepakt, positie {pos} van {total}. Pijltoetsen om te verplaatsen, Spatie om neer te zetten, Escape om te annuleren.",
  moved: "{label} naar positie {pos} van {total}.",
  dropped: "{label} neergezet op positie {pos} van {total}.",
  cancelled: "Verplaatsen geannuleerd. {label} staat terug op positie {pos}.",
};

const vul = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const tekst = (n: React.ReactNode) => (typeof n === "string" || typeof n === "number" ? String(n) : "");

/**
 * SortableList — sleep rijen aan het greepje naar een nieuwe plek; de andere rijen schuiven
 * opzij. Met het toetsenbord: Spatie pakt op, pijltoetsen verplaatsen, Spatie zet neer.
 */
export const SortableList = React.forwardRef<HTMLUListElement, SortableListProps>(function SortableList(
  { items, defaultItems = [], onItemsChange, texts, className, "aria-label": label = "Sorteerbare lijst", ...rest },
  ref
) {
  const t = { ...NL, ...texts };
  const [lijst, setLijst] = useControllableState<SortableItem[]>({ value: items, defaultValue: defaultItems, onChange: onItemsChange });
  const [sleep, setSleep] = React.useState<{ id: string; van: number; naar: number; dy: number; hoogte: number } | null>(null);
  const [opgepakt, setOpgepakt] = React.useState<{ id: string; begin: SortableItem[] } | null>(null);
  const [melding, setMelding] = React.useState("");
  const rijen = React.useRef<Map<string, HTMLLIElement>>(new Map());
  const start = React.useRef<{ y: number; midden: number[] } | null>(null);

  const verplaats = (van: number, naar: number, bron = lijst) => {
    const kopie = [...bron];
    const [weg] = kopie.splice(van, 1);
    kopie.splice(naar, 0, weg);
    return kopie;
  };

  const grepen = (id: string) => rijen.current.get(id)?.querySelector<HTMLButtonElement>("button");

  return (
    <>
      <ul ref={ref} className={cn("list-none m-0 p-0 flex flex-col gap-[8px] w-full", className)} aria-label={label} data-dragging={sleep ? "" : undefined} {...rest}>
        {lijst.map((item, i) => {
          let schuif = 0;
          if (sleep && item.id !== sleep.id) {
            if (sleep.van < sleep.naar && i > sleep.van && i <= sleep.naar) schuif = -sleep.hoogte;
            if (sleep.van > sleep.naar && i < sleep.van && i >= sleep.naar) schuif = sleep.hoogte;
          }
          const actief = sleep?.id === item.id;
          const naam = tekst(item.label);
          return (
            <li
              key={item.id}
              ref={(el) => {
                if (el) rijen.current.set(item.id, el);
                else rijen.current.delete(item.id);
              }}
              className="ui-sortable-item relative flex items-center gap-[8px] p-[8px_14px_8px_6px] border border-solid border-border rounded-lg bg-surface text-text [transition:transform_var(--dur)_var(--ease-out),_box-shadow_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)] data-[dragging]:z-[2] data-[dragging]:[transition:box-shadow_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)] data-[dragging]:border-accent data-[dragging]:shadow-md data-[dragging]:cursor-grabbing data-[lifted]:border-accent data-[lifted]:shadow-md motion-reduce:[transition:none]"
              data-dragging={actief ? "" : undefined}
              data-lifted={opgepakt?.id === item.id ? "" : undefined}
              style={{ transform: actief ? `translateY(${sleep!.dy}px)` : schuif ? `translateY(${schuif}px)` : undefined }}
            >
              <button
                type="button"
                className="flex-none grid place-items-center w-[28px] h-[28px] p-0 border-0 rounded-md bg-transparent text-text-3 cursor-grab [touch-action:none] [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text aria-pressed:bg-surface-2 aria-pressed:text-text focus-visible:outline-none focus-visible:shadow-ring [.ui-sortable-item[data-dragging]_&]:cursor-grabbing [.ui-sortable-item[data-dragging]_&]:text-accent-active"
                aria-label={vul(t.handle, { label: naam })}
                aria-pressed={opgepakt?.id === item.id}
                onPointerDown={(event) => {
                  if (event.button > 0 || opgepakt) return;
                  event.preventDefault();
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  const midden = lijst.map((x) => {
                    const r = rijen.current.get(x.id)!.getBoundingClientRect();
                    return r.top + r.height / 2;
                  });
                  const r = rijen.current.get(item.id)!.getBoundingClientRect();
                  const gap = i < lijst.length - 1 ? midden[i + 1] - midden[i] : i > 0 ? midden[i] - midden[i - 1] : r.height;
                  start.current = { y: event.clientY, midden };
                  setSleep({ id: item.id, van: i, naar: i, dy: 0, hoogte: gap });
                }}
                onPointerMove={(event) => {
                  const s = start.current;
                  if (!s || !sleep || sleep.id !== item.id) return;
                  const dy = event.clientY - s.y;
                  const y = s.midden[sleep.van] + dy;
                  const naar = s.midden.filter((m, j) => j !== sleep.van && m < y).length;
                  setSleep({ ...sleep, dy, naar });
                }}
                onPointerUp={() => {
                  if (!sleep) return;
                  if (sleep.naar !== sleep.van) {
                    setLijst(verplaats(sleep.van, sleep.naar));
                    setMelding(vul(t.dropped, { label: naam, pos: sleep.naar + 1, total: lijst.length }));
                  }
                  start.current = null;
                  setSleep(null);
                }}
                onPointerCancel={() => {
                  start.current = null;
                  setSleep(null);
                }}
                onKeyDown={(event) => {
                  const total = lijst.length;
                  if (event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    if (opgepakt?.id === item.id) {
                      setOpgepakt(null);
                      setMelding(vul(t.dropped, { label: naam, pos: i + 1, total }));
                    } else {
                      setOpgepakt({ id: item.id, begin: lijst });
                      setMelding(vul(t.lifted, { label: naam, pos: i + 1, total }));
                    }
                    return;
                  }
                  if (opgepakt?.id !== item.id) return;
                  if (event.key === "Escape") {
                    event.preventDefault();
                    const begin = opgepakt.begin;
                    setLijst(begin);
                    setOpgepakt(null);
                    setMelding(vul(t.cancelled, { label: naam, pos: begin.findIndex((x) => x.id === item.id) + 1 }));
                    requestAnimationFrame(() => grepen(item.id)?.focus());
                    return;
                  }
                  const stap = { ArrowUp: -1, ArrowDown: 1 }[event.key];
                  if (!stap) return;
                  event.preventDefault();
                  const naar = i + stap;
                  if (naar < 0 || naar >= total) return;
                  setLijst(verplaats(i, naar));
                  setMelding(vul(t.moved, { label: naam, pos: naar + 1, total }));
                  requestAnimationFrame(() => grepen(item.id)?.focus());
                }}
                onBlur={() => {
                  if (opgepakt?.id === item.id) setOpgepakt(null);
                }}
              >
                <Icon name="grip" size={16} />
              </button>
              <span className="flex-1 min-w-0 text-sm font-semibold overflow-hidden text-ellipsis whitespace-nowrap">{item.label}</span>
              {item.meta && <span className="flex-none text-[12.5px] text-text-3 tabular-nums">{item.meta}</span>}
            </li>
          );
        })}
      </ul>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="assertive">
        {melding}
      </span>
    </>
  );
});
