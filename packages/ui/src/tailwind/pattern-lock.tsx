"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <div ref={ref} className={cn("ui-pattern inline-flex flex-col items-center gap-[14px] p-[18px] border border-solid border-border rounded-xl bg-surface text-text [--lui-pattern-kleur:var(--accent)] data-[state=success]:[--lui-pattern-kleur:var(--green)] data-[state=error]:[--lui-pattern-kleur:var(--red)]", className)} data-state={staat} role="group" aria-label={label} {...rest}>
      <span className="grid place-items-center w-[36px] h-[36px] rounded-full bg-surface-2 text-text-2 [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-pattern[data-state='success']_&]:bg-[color:color-mix(in_srgb,_var(--green)_16%,_transparent)] [.ui-pattern[data-state='success']_&]:text-green [.ui-pattern[data-state='success']_&]:[animation:lui-pattern-pop_.4s_var(--ease-pop)] [.ui-pattern[data-state='error']_&]:text-red motion-reduce:[animation:none]!" aria-hidden="true">
        <Icon name={staat === "success" ? "check" : "lock"} size={18} />
      </span>
      <div
        ref={veld}
        className="relative grid grid-cols-[repeat(3,_1fr)] [width:var(--lui-pattern-size,_192px)] aspect-[1] [touch-action:none] select-none [cursor:crosshair] [.ui-pattern[data-state='error']_&]:[animation:lui-pattern-schud_.4s_var(--ease)] motion-reduce:[animation:none]!"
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
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible [&_polyline]:[fill:none] [&_polyline]:[stroke:var(--lui-pattern-kleur)] [&_polyline]:[stroke-width:2.4] [&_polyline]:[stroke-linecap:round] [&_polyline]:[stroke-linejoin:round] [&_polyline]:[transition:stroke_var(--dur)_var(--ease)] [&_line]:[fill:none] [&_line]:[stroke:var(--lui-pattern-kleur)] [&_line]:[stroke-width:2.4] [&_line]:[stroke-linecap:round] [&_line]:[stroke-linejoin:round] [&_line]:[transition:stroke_var(--dur)_var(--ease)] [&_line]:opacity-[.5]" viewBox="0 0 100 100" aria-hidden="true">
          {patroon.length > 1 && <polyline points={patroon.map((i) => `${midden(i).x},${midden(i).y}`).join(" ")} />}
          {staat === "drawing" && laatste && wijzer && <line x1={laatste.x} y1={laatste.y} x2={wijzer.x} y2={wijzer.y} />}
        </svg>
        {Array.from({ length: 9 }, (_, i) => {
          const aan = patroon.includes(i);
          return (
            <button
              key={i}
              type="button"
              className="relative z-[1] grid place-items-center p-0 border-0 bg-transparent [cursor:inherit] rounded-full [&_span]:block [&_span]:w-[14px] [&_span]:h-[14px] [&_span]:rounded-full [&_span]:bg-text-3 [&_span]:[transition:transform_var(--dur-fast)_var(--ease-pop),_background_var(--dur)_var(--ease),_box-shadow_var(--dur)_var(--ease)] data-[active]:[&_span]:[transform:scale(1.25)] data-[active]:[&_span]:bg-[color:var(--lui-pattern-kleur)] data-[active]:[&_span]:shadow-[0_0_0_6px_color-mix(in_srgb,_var(--lui-pattern-kleur)_18%,_transparent)] focus-visible:outline-none focus-visible:[&_span]:shadow-ring disabled:cursor-default motion-reduce:[&_span]:[transition:none]"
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
      <div className="flex gap-[8px]">
        <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-2 data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" onClick={wis} disabled={staat === "checking" || patroon.length === 0}>
          {t.clear}
        </button>
        <button type="button" className="h-[30px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-2 data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover disabled:opacity-[.45] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" data-primary="" onClick={() => klaar(pad.current)} disabled={vergrendeld || patroon.length === 0}>
          {t.done}
        </button>
      </div>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">
        {melding}
      </span>
    </div>
  );
});
