"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface SwipeDeckCard {
  id: string;
  /** Naam voor schermlezers en de teller. */
  label: string;
  content: React.ReactNode;
}

export interface SwipeDeckTexts {
  previous: string;
  next: string;
  /** {n} en {total} worden ingevuld. */
  position: string;
  deck: string;
}

export interface SwipeDeckProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  cards: SwipeDeckCard[];
  /** Index van de bovenste kaart. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Veerkracht van de veer: hoger = sneller terug. */
  stiffness?: number;
  /** Demping: lager = meer na-wiebelen. */
  damping?: number;
  /** Hoeveel pixels je moet slepen voor de kaart wegvliegt. */
  threshold?: number;
  /** Toont pijltjes en teller onder de stapel. */
  controls?: boolean;
  texts?: Partial<SwipeDeckTexts>;
}

const TEKST: SwipeDeckTexts = { previous: "Vorige kaart", next: "Volgende kaart", position: "{n} / {total}", deck: "Kaartenstapel" };

function zonderBeweging() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

const tweeCijfers = (n: number) => String(n).padStart(2, "0");

/**
 * SwipeDeck — stapel kaarten. Sleep de bovenste weg en hij schuift achteraan de stapel;
 * laat je te vroeg los, dan veert hij terug. Pijltjes (knoppen of toetsenbord) bladeren ook.
 */
export const SwipeDeck = React.forwardRef<HTMLDivElement, SwipeDeckProps>(function SwipeDeck(
  { cards, index, defaultIndex = 0, onIndexChange, stiffness = 320, damping = 24, threshold = 90, controls = true, texts, className, onKeyDown, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const n = cards.length;
  const [eigen, setEigen] = React.useState(defaultIndex);
  const actief = n ? (((index ?? eigen) % n) + n) % n : 0;
  const bovenste = React.useRef<HTMLDivElement>(null);
  const sleep = React.useRef<{ x: number; y: number; px: number; py: number; t: number; vx: number; vy: number; id: number } | null>(null);
  const pos = React.useRef({ x: 0, y: 0 });
  const raf = React.useRef(0);
  const [weg, setWeg] = React.useState<null | 1 | -1>(null);

  const zet = (i: number) => {
    const v = ((i % n) + n) % n;
    if (index === undefined) setEigen(v);
    onIndexChange?.(v);
  };

  const teken = (x: number, y: number) => {
    pos.current = { x, y };
    const el = bovenste.current;
    if (el) el.style.transform = `translate(${x}px, ${y}px) rotate(${x / 18}deg)`;
  };

  // Eenvoudige veer (massa 1) naar een doel; roept klaar() op als hij stilligt.
  const veer = (doelX: number, doelY: number, v0x: number, v0y: number, klaar?: () => void) => {
    cancelAnimationFrame(raf.current);
    if (zonderBeweging()) {
      teken(doelX, doelY);
      klaar?.();
      return;
    }
    let { x, y } = pos.current;
    let vx = v0x;
    let vy = v0y;
    let vorige = performance.now();
    const stap = (nu: number) => {
      const dt = Math.min(0.032, (nu - vorige) / 1000);
      vorige = nu;
      const ax = -stiffness * (x - doelX) - damping * vx;
      const ay = -stiffness * (y - doelY) - damping * vy;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;
      teken(x, y);
      if (Math.abs(x - doelX) < 0.5 && Math.abs(y - doelY) < 0.5 && Math.abs(vx) < 5 && Math.abs(vy) < 5) {
        teken(doelX, doelY);
        klaar?.();
        return;
      }
      raf.current = requestAnimationFrame(stap);
    };
    raf.current = requestAnimationFrame(stap);
  };

  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);
  // Nieuwe bovenste kaart begint altijd in het midden.
  React.useLayoutEffect(() => {
    pos.current = { x: 0, y: 0 };
    if (bovenste.current) bovenste.current.style.transform = "";
  }, [actief]);

  const gooi = (richting: 1 | -1, vy = 0) => {
    const breed = (bovenste.current?.offsetWidth ?? 300) * 1.6;
    setWeg(richting);
    const doel = richting * breed;
    if (zonderBeweging()) {
      setWeg(null);
      zet(actief + 1);
      return;
    }
    cancelAnimationFrame(raf.current);
    const start = { ...pos.current };
    const t0 = performance.now();
    const duur = 260;
    const stap = (nu: number) => {
      const p = Math.min(1, (nu - t0) / duur);
      const e = p * p;
      teken(start.x + (doel - start.x) * e, start.y + vy * 0.15 * e);
      if (p < 1) raf.current = requestAnimationFrame(stap);
      else {
        setWeg(null);
        zet(actief + 1);
      }
    };
    raf.current = requestAnimationFrame(stap);
  };

  const vorige = () => zet(actief - 1);
  const volgende = () => (n > 1 ? gooi(-1) : undefined);

  const zichtbaar = Math.min(n, 3);
  const label = n ? cards[actief].label : "";

  return (
    <div
      ref={ref}
      className={cn("ui-swipedeck grid [justify-items:center] gap-[18px] w-full outline-none", className)}
      role="region"
      aria-roledescription={t.deck}
      aria-label={t.deck}
      tabIndex={0}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || n < 2) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          volgende();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          vorige();
        }
      }}
      {...rest}
    >
      <div className="[.ui-swipedeck:focus-visible_&]:rounded-xl [.ui-swipedeck:focus-visible_&]:shadow-ring relative grid w-full max-w-[280px]">
        {Array.from({ length: zichtbaar }, (_, d) => {
          const kaart = cards[(actief + d) % n];
          const top = d === 0;
          return (
            <div
              key={kaart.id}
              ref={top ? bovenste : undefined}
              className="[grid-area:1_/_1] relative overflow-hidden rounded-xl bg-surface border border-solid border-border shadow-md [touch-action:none] select-none [transition:translate_.45s_cubic-bezier(.3,_1.3,_.5,_1),_scale_.45s_cubic-bezier(.3,_1.3,_.5,_1),_rotate_.45s_cubic-bezier(.3,_1.3,_.5,_1),_opacity_var(--dur)] data-[depth=0]:cursor-grab data-[depth=0]:shadow-lg [&[data-depth='0'][data-dragging]]:cursor-grabbing data-[depth=1]:[translate:14px_-8px] data-[depth=1]:[rotate:3deg] data-[depth=1]:[scale:.96] data-[depth=2]:[translate:26px_-14px] data-[depth=2]:[rotate:6deg] data-[depth=2]:[scale:.92] data-[depth=2]:opacity-[.8] [&_img]:block [&_img]:w-full [&_img]:pointer-events-none [&_img]:[-webkit-user-drag:none] motion-reduce:[transition:none]"
              data-depth={d}
              data-leaving={top && weg ? "" : undefined}
              aria-hidden={top ? undefined : true}
              inert={top ? undefined : true}
              style={{ zIndex: zichtbaar - d }}
              onPointerDown={
                top
                  ? (e) => {
                      if (e.button !== 0 || weg) return;
                      cancelAnimationFrame(raf.current);
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      sleep.current = { x: e.clientX - pos.current.x, y: e.clientY - pos.current.y, px: e.clientX, py: e.clientY, t: performance.now(), vx: 0, vy: 0, id: e.pointerId };
                      e.currentTarget.setAttribute("data-dragging", "");
                    }
                  : undefined
              }
              onPointerMove={
                top
                  ? (e) => {
                      const s = sleep.current;
                      if (!s || s.id !== e.pointerId) return;
                      const nu = performance.now();
                      const dt = Math.max(16, nu - s.t) / 1000;
                      s.vx = (e.clientX - s.px) / dt;
                      s.vy = (e.clientY - s.py) / dt;
                      s.px = e.clientX;
                      s.py = e.clientY;
                      s.t = nu;
                      teken(e.clientX - s.x, e.clientY - s.y);
                    }
                  : undefined
              }
              onPointerUp={
                top
                  ? (e) => {
                      const s = sleep.current;
                      if (!s || s.id !== e.pointerId) return;
                      sleep.current = null;
                      e.currentTarget.removeAttribute("data-dragging");
                      const { x } = pos.current;
                      if (n > 1 && (Math.abs(x) > threshold || Math.abs(s.vx) > 900)) gooi(x + s.vx * 0.1 > 0 ? 1 : -1, s.vy);
                      else veer(0, 0, s.vx, s.vy);
                    }
                  : undefined
              }
              onPointerCancel={
                top
                  ? (e) => {
                      sleep.current = null;
                      e.currentTarget.removeAttribute("data-dragging");
                      veer(0, 0, 0, 0);
                    }
                  : undefined
              }
            >
              {kaart.content}
            </div>
          );
        })}
      </div>
      {controls && n > 1 ? (
        <div className="flex items-center gap-[6px] p-[3px] rounded-full bg-surface-2 border border-solid border-border">
          <button type="button" className="grid place-items-center w-[28px] h-[28px] p-0 border-0 rounded-full bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={t.previous} onClick={vorige}>
            <Icon name="chevronLeft" size={15} />
          </button>
          <span className="min-w-[52px] text-[12px] text-text-2 text-center tabular-nums" aria-hidden="true">
            {t.position.replace("{n}", tweeCijfers(actief + 1)).replace("{total}", tweeCijfers(n))}
          </span>
          <button type="button" className="grid place-items-center w-[28px] h-[28px] p-0 border-0 rounded-full bg-transparent text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={t.next} onClick={volgende}>
            <Icon name="chevronRight" size={15} />
          </button>
        </div>
      ) : null}
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" aria-live="polite">
        {n ? `${label}, ${t.position.replace("{n}", String(actief + 1)).replace("{total}", String(n))}` : ""}
      </span>
    </div>
  );
});
