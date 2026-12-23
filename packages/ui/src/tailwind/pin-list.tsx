"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface PinListItem {
  id: string;
  title: React.ReactNode;
  /** Tekst voor de pinknop als title geen gewone tekst is. */
  name?: string;
  /** Iets vooraan, bv. een Avatar. */
  leading?: React.ReactNode;
  /** Klein grijs rechts, bv. een tijd. */
  meta?: React.ReactNode;
}

export interface PinListTexts {
  /** {name} wordt ingevuld. */
  pin: string;
  unpin: string;
  list: string;
}

export interface PinListProps extends React.HTMLAttributes<HTMLUListElement> {
  items: PinListItem[];
  pinned?: string[];
  defaultPinned?: string[];
  onPinnedChange?: (pinned: string[]) => void;
  texts?: Partial<PinListTexts>;
}

const TEKST: PinListTexts = { pin: "{name} vastpinnen", unpin: "{name} losmaken", list: "Gesprekken" };

function zonderBeweging() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * PinList — lijst waarin een vastgepinde rij soepel naar boven schuift (de laatst
 * gepinde bovenaan). Losmaken zet hem terug op zijn oude plek.
 */
export const PinList = React.forwardRef<HTMLUListElement, PinListProps>(function PinList(
  { items, pinned, defaultPinned = [], onPinnedChange, texts, className, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [eigen, setEigen] = React.useState(defaultPinned);
  const vast = pinned ?? eigen;
  const rijen = React.useRef(new Map<string, HTMLLIElement>());
  const vorige = React.useRef(new Map<string, number>());

  const volgorde = React.useMemo(() => {
    const boven = vast.map((id) => items.find((i) => i.id === id)).filter(Boolean) as PinListItem[];
    return [...boven, ...items.filter((i) => !vast.includes(i.id))];
  }, [items, vast]);

  const meet = () => {
    const m = new Map<string, number>();
    rijen.current.forEach((el, id) => m.set(id, el.getBoundingClientRect().top));
    return m;
  };

  // FLIP: na het herschikken elke rij laten vertrekken van waar hij stond.
  React.useLayoutEffect(() => {
    const oud = vorige.current;
    const nu = meet();
    vorige.current = nu;
    if (!oud.size || zonderBeweging()) return;
    nu.forEach((top, id) => {
      const was = oud.get(id);
      const el = rijen.current.get(id);
      if (was === undefined || !el || was === top || typeof el.animate !== "function") return;
      el.animate([{ transform: `translateY(${was - top}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3, 1.2, .5, 1)" });
    });
  }, [volgorde]);

  const wissel = (id: string) => {
    vorige.current = meet();
    const nieuw = vast.includes(id) ? vast.filter((v) => v !== id) : [id, ...vast];
    if (pinned === undefined) setEigen(nieuw);
    onPinnedChange?.(nieuw);
  };

  return (
    <ul ref={ref} className={cn("grid gap-[6px] w-full max-w-[360px] m-0 p-0 list-none", className)} aria-label={t.list} {...rest}>
      {volgorde.map((item) => {
        const isVast = vast.includes(item.id);
        const naam = item.name ?? (typeof item.title === "string" ? item.title : item.id);
        return (
          <li
            key={item.id}
            ref={(el) => {
              if (el) rijen.current.set(item.id, el);
              else rijen.current.delete(item.id);
            }}
            className="relative flex items-center gap-[10px] min-h-[42px] p-[4px_6px_4px_10px] rounded-md bg-surface border border-solid border-border shadow-xs [transition:border-color_var(--dur),_background_var(--dur)] data-[pinned]:[border-color:color-mix(in_oklab,_var(--accent)_35%,_var(--border))] data-[pinned]:bg-[color:color-mix(in_oklab,_var(--accent)_5%,_var(--surface))]"
            data-pinned={isVast ? "" : undefined}
          >
            {item.leading ? <span className="flex flex-none">{item.leading}</span> : null}
            <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[13.5px] font-semibold text-text">{item.title}</span>
            {item.meta ? <span className="flex-none text-[11.5px] text-text-3 tabular-nums">{item.meta}</span> : null}
            <button
              type="button"
              className="grid place-items-center w-[28px] h-[28px] p-0 border-0 rounded-sm bg-transparent text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_transform_var(--dur)_var(--ease-pop)] hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-ring aria-pressed:text-accent aria-pressed:[transform:rotate(-20deg)] aria-pressed:[&_svg]:[fill:color-mix(in_oklab,_var(--accent)_25%,_transparent)] motion-reduce:[transition:none]"
              aria-pressed={isVast}
              aria-label={(isVast ? t.unpin : t.pin).replace("{name}", naam)}
              onClick={() => wissel(item.id)}
            >
              <Icon name="mapPin" size={14} />
            </button>
          </li>
        );
      })}
    </ul>
  );
});
