"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";

export type PatternLockState = "idle" | "drawing" | "checking" | "success" | "error";

export interface PatternLockTexts {
  dot: string;
  done: string;
  clear: string;
  tooShort: string;
  success: string;
  error: string;
}

export interface PatternLockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Krijgt de punten (0–8, rij per rij) en zegt of het patroon juist is. Mag een belofte teruggeven. */
  onComplete?: (pattern: number[]) => boolean | void | Promise<boolean | void>;
  /** Minimum aantal punten. */
  minLength?: number;
  /** Teksten; {n} wordt het nummer van het punt, {min} het minimum. */
  texts?: Partial<PatternLockTexts>;
  "aria-label"?: string;
}

const NL: PatternLockTexts = {
  dot: "Punt {n}",
  done: "Ontgrendelen",
  clear: "Wissen",
  tooShort: "Verbind minstens {min} punten.",
  success: "Ontgrendeld.",
  error: "Fout patroon, probeer opnieuw.",
};

const vul = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const midden = (i: number) => ({ x: ((i % 3) + 0.5) * (100 / 3), y: (Math.floor(i / 3) + 0.5) * (100 / 3) });

/**
 * PatternLock — veeg over de 3×3 punten om ze te verbinden. Juist: alles kleurt groen en het
 * slotje gaat open. Fout: het raster schudt rood en wist zichzelf. Met het toetsenbord kies je
 * de punten één voor één en druk je op Ontgrendelen.
 */
export const PatternLock = React.forwardRef<HTMLDivElement, PatternLockProps>(function PatternLock(
  { onComplete, minLength = 4, texts, className, "aria-label": label = "Ontgrendelpatroon", ...rest },
  ref
) {
  const t = { ...NL, ...texts };
  const [patroon, setPatroon] = React.useState<number[]>([]);
  const [staat, setStaat] = React.useState<PatternLockState>("idle");
  const [wijzer, setWijzer] = React.useState<{ x: number; y: number } | null>(null);
  const [melding, setMelding] = React.useState("");
  const veld = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pad = React.useRef<number[]>([]);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const zet = (p: number[]) => {
    pad.current = p;
    setPatroon(p);
  };

  const wis = () => {
    clearTimeout(timer.current);
    zet([]);
    setStaat("idle");
    setWijzer(null);
  };

  const klaar = async (p: number[]) => {
    setWijzer(null);
    if (p.length === 0) return wis();
    if (p.length < minLength) {
      setStaat("error");
      setMelding(vul(t.tooShort, { min: minLength }));
      timer.current = setTimeout(wis, 700);
      return;
    }
    setStaat("checking");
    let goed: boolean | void = true;
    try {
      goed = await onComplete?.(p);
    } catch {
      goed = false;
    }
    if (goed === false) {
      setStaat("error");
      setMelding(t.error);
      timer.current = setTimeout(wis, 800);
    } else {
      setStaat("success");
      setMelding(t.success);
    }
  };

  const positie = (event: React.PointerEvent) => {
    const r = veld.current!.getBoundingClientRect();
    return { x: ((event.clientX - r.left) / r.width) * 100, y: ((event.clientY - r.top) / r.height) * 100 };
  };

  const raak = (p: { x: number; y: number }) => {
    for (let i = 0; i < 9; i++) {
      const m = midden(i);
      if (Math.hypot(m.x - p.x, m.y - p.y) < 11 && !pad.current.includes(i)) zet([...pad.current, i]);
    }
  };

  const vergrendeld = staat === "checking" || staat === "success";
  const laatste = patroon.length ? midden(patroon[patroon.length - 1]) : null;

  return (
    <div ref={ref} className={cn("lui-pattern", className)} data-state={staat} role="group" aria-label={label} {...rest}>
      <span className="lui-pattern-lock" aria-hidden="true">
        <Icon name={staat === "success" ? "check" : "lock"} size={18} />
      </span>
      <div
        ref={veld}
        className="lui-pattern-grid"
        onPointerDown={(event) => {
          if (event.button > 0 || vergrendeld) return;
          event.preventDefault();
          clearTimeout(timer.current);
          event.currentTarget.setPointerCapture?.(event.pointerId);
          zet([]);
          setStaat("drawing");
          const p = positie(event);
          setWijzer(p);
          raak(p);
        }}
        onPointerMove={(event) => {
          if (staat !== "drawing") return;
          const p = positie(event);
          setWijzer(p);
          raak(p);
        }}
        onPointerUp={() => {
          if (staat === "drawing") klaar(pad.current);
        }}
        onPointerCancel={wis}
      >
        <svg className="lui-pattern-lines" viewBox="0 0 100 100" aria-hidden="true">
          {patroon.length > 1 && <polyline points={patroon.map((i) => `${midden(i).x},${midden(i).y}`).join(" ")} />}
          {staat === "drawing" && laatste && wijzer && <line x1={laatste.x} y1={laatste.y} x2={wijzer.x} y2={wijzer.y} />}
        </svg>
        {Array.from({ length: 9 }, (_, i) => {
          const aan = patroon.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="lui-pattern-dot"
              data-active={aan ? "" : undefined}
              aria-label={vul(t.dot, { n: i + 1 })}
              aria-pressed={aan}
              disabled={vergrendeld}
              onClick={(event) => {
                // Muis- en touchklikken komen via het slepen; hier alleen het toetsenbord (detail 0).
                if (event.detail !== 0 || aan) return;
                if (staat === "error") return;
                setStaat("idle");
                zet([...pad.current, i]);
              }}
            >
              <span />
            </button>
          );
        })}
      </div>
      <div className="lui-pattern-actions">
        <button type="button" className="lui-pattern-btn" onClick={wis} disabled={staat === "checking" || patroon.length === 0}>
          {t.clear}
        </button>
        <button type="button" className="lui-pattern-btn" data-primary="" onClick={() => klaar(pad.current)} disabled={vergrendeld || patroon.length === 0}>
          {t.done}
        </button>
      </div>
      <span className="lui-sr-only" role="status" aria-live="polite">
        {melding}
      </span>
    </div>
  );
});
