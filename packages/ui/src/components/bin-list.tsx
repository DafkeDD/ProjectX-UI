"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div ref={ref} className={cn("lui-binlist", className)} {...rest}>
      {lijst.length ? (
        <ul className="lui-binlist-list">
          {lijst.map((item) => {
            const naam = item.name ?? (typeof item.label === "string" ? item.label : item.id);
            return (
              <li
                key={item.id}
                ref={(el) => {
                  if (el) rijen.current.set(item.id, el);
                  else rijen.current.delete(item.id);
                }}
                className="lui-binlist-row"
                data-leaving={weg.includes(item.id) ? "" : undefined}
              >
                <span className="lui-binlist-item">
                  <span className="lui-binlist-swatch" style={{ background: item.color ?? "var(--accent)" }} aria-hidden="true" />
                  <span className="lui-binlist-label">{item.label}</span>
                  <button
                    type="button"
                    className="lui-binlist-remove"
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
        <p className="lui-binlist-empty">{t.empty}</p>
      )}
      <span ref={bak} key={raak} className="lui-binlist-bin" data-hit={raak ? "" : undefined} role="img" aria-label={t.bin}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <g className="lui-binlist-lid">
            <path d="M3.5 6h17" />
            <path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6" />
          </g>
          <path d="M5.5 6.5 6.6 19.2A2 2 0 0 0 8.6 21h6.8a2 2 0 0 0 2-1.8l1.1-12.7" />
          <path d="M10 10.5v6M14 10.5v6" />
        </svg>
        {teller ? <span className="lui-binlist-count">{teller}</span> : null}
      </span>
      <span className="lui-sr-only" aria-live="polite">
        {teller ? t.count.replace("{n}", String(teller)) : ""}
      </span>
    </div>
  );
});
