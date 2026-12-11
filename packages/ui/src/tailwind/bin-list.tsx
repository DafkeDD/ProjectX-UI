"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface BinListItem {
  id: string;
  label: React.ReactNode;
  /** Kleur van het blokje vooraan (een CSS-kleur of token, zoals var(--red)). */
  color?: string;
  /** Tekst voor de verwijderknop als label geen gewone tekst is. */
  name?: string;
}

export interface BinListTexts {
  /** {name} wordt ingevuld. */
  remove: string;
  bin: string;
  /** {n} wordt ingevuld. */
  count: string;
  empty: React.ReactNode;
}

export interface BinListProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: BinListItem[];
  defaultItems?: BinListItem[];
  /** Na de vlucht naar de prullenbak. Met items (gestuurd) haal je het item hier zelf weg. */
  onRemove?: (item: BinListItem) => void;
  texts?: Partial<BinListTexts>;
}

const TEKST: BinListTexts = { remove: "{name} verwijderen", bin: "Prullenbak", count: "{n} in de prullenbak", empty: "Alles opgeruimd" };

function zonderBeweging() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * BinList — lijst waarin een verwijderd item naar de prullenbak vliegt. Het deksel wipt
 * als het item binnen is en de rest van de lijst schuift netjes dicht.
 */
export const BinList = React.forwardRef<HTMLDivElement, BinListProps>(function BinList(
  { items, defaultItems = [], onRemove, texts, className, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [eigen, setEigen] = React.useState(defaultItems);
  const lijst = items ?? eigen;
  const [weg, setWeg] = React.useState<string[]>([]);
  const [teller, setTeller] = React.useState(0);
  const [raak, setRaak] = React.useState(0);
  const bak = React.useRef<HTMLSpanElement>(null);
  const rijen = React.useRef(new Map<string, HTMLLIElement>());

  const klaar = (item: BinListItem) => {
    setWeg((w) => w.filter((id) => id !== item.id));
    if (items === undefined) setEigen((l) => l.filter((i) => i.id !== item.id));
    setTeller((n) => n + 1);
    onRemove?.(item);
  };

  const verwijder = (item: BinListItem) => {
    if (weg.includes(item.id)) return;
    setWeg((w) => [...w, item.id]);
    const rij = rijen.current.get(item.id);
    const kaart = rij?.firstElementChild as HTMLElement | null;
    const doel = bak.current;
    if (!rij || !kaart || !doel || typeof kaart.animate !== "function" || zonderBeweging()) {
      setRaak((n) => n + 1);
      klaar(item);
      return;
    }
    const a = kaart.getBoundingClientRect();
    const b = doel.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const vlucht = kaart.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 30}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-14deg)`, opacity: 0 },
      ],
      { duration: 400, easing: "cubic-bezier(.4, 0, .6, 1)", fill: "forwards" }
    );
    vlucht.onfinish = () => {
      setRaak((n) => n + 1);
      const sluit = rij.animate([{ height: `${rij.offsetHeight}px`, marginBottom: "0px" }, { height: "0px", marginBottom: "-8px" }], {
        duration: 220,
        easing: "cubic-bezier(.4, 0, .2, 1)",
        fill: "forwards",
      });
      sluit.onfinish = () => klaar(item);
    };
  };

  return (
    <div ref={ref} className={cn("relative flex items-end gap-[18px] w-full max-w-[380px]", className)} {...rest}>
      {lijst.length ? (
        <ul className="flex-1 grid gap-[8px] m-0 p-0 list-none min-w-0">
          {lijst.map((item) => {
            const naam = item.name ?? (typeof item.label === "string" ? item.label : item.id);
            return (
              <li
                key={item.id}
                ref={(el) => {
                  if (el) rijen.current.set(item.id, el);
                  else rijen.current.delete(item.id);
                }}
                className="block overflow-visible"
                data-leaving={weg.includes(item.id) ? "" : undefined}
              >
                <span className="flex items-center gap-[10px] h-[40px] p-[0_6px_0_12px] rounded-md bg-surface border border-solid border-border shadow-xs [will-change:transform]">
                  <span className="flex-none w-[10px] h-[10px] rounded-[3px]" style={{ background: item.color ?? "var(--accent)" }} aria-hidden="true" />
                  <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[13.5px] font-medium text-text">{item.label}</span>
                  <button
                    type="button"
                    className="grid place-items-center w-[28px] h-[28px] p-0 border-0 rounded-sm bg-transparent text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-[color:color-mix(in_oklab,_var(--red)_12%,_transparent)] hover:text-red focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-default"
                    aria-label={t.remove.replace("{name}", naam)}
                    disabled={weg.includes(item.id)}
                    onClick={() => verwijder(item)}
                  >
                    <Icon name="x" size={14} />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="flex-1 m-0 py-[12px] px-0 text-[13px] text-text-3 text-center">{t.empty}</p>
      )}
      <span ref={bak} key={raak} className="ui-binlist-bin relative flex-none grid place-items-center w-[52px] h-[52px] rounded-md bg-surface-2 text-text-2 border border-solid border-border data-[hit]:[animation:lui-binlist-schok_.35s_var(--ease-pop)] motion-reduce:data-[hit]:[animation:none]" data-hit={raak ? "" : undefined} role="img" aria-label={t.bin}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <g className="[transform-box:fill-box] [transform-origin:0%_100%] [.ui-binlist-bin[data-hit]_&]:[animation:lui-binlist-deksel_.4s_var(--ease-pop)] motion-reduce:[.ui-binlist-bin[data-hit]_&]:[animation:none]">
            <path d="M3.5 6h17" />
            <path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6" />
          </g>
          <path d="M5.5 6.5 6.6 19.2A2 2 0 0 0 8.6 21h6.8a2 2 0 0 0 2-1.8l1.1-12.7" />
          <path d="M10 10.5v6M14 10.5v6" />
        </svg>
        {teller ? <span className="absolute top-[-6px] right-[-6px] min-w-[18px] h-[18px] py-0 px-[5px] rounded-full bg-red text-[color:#fff] text-[11px] font-bold leading-[18px] text-center">{teller}</span> : null}
      </span>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" aria-live="polite">
        {teller ? t.count.replace("{n}", String(teller)) : ""}
      </span>
    </div>
  );
});
