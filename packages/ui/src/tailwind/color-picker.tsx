"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_COLORPICKER: Record<string, string> = {
  "sm": "ui-colorpicker-sm [--lui-cp-w:calc(192px_*_var(--density))] gap-[8px] p-[8px]",
  "lg": "ui-colorpicker-lg [--lui-cp-w:calc(288px_*_var(--density))] gap-[12px] p-[12px]",
  "area": "relative h-[calc(148px_*_var(--density))] rounded-sm [cursor:crosshair] [touch-action:none] outline-none overflow-hidden [.ui-colorpicker-lg_&]:h-[calc(180px_*_var(--density))] [.ui-colorpicker-sm_&]:h-[calc(120px_*_var(--density))] focus-visible:shadow-ring",
  "white": "absolute inset-0 rounded-[inherit] pointer-events-none bg-[linear-gradient(to_right,_#fff,_rgba(255,_255,_255,_0))]",
  "black": "absolute inset-0 rounded-[inherit] pointer-events-none bg-[linear-gradient(to_top,_#000,_rgba(0,_0,_0,_0))]",
  "thumb": "absolute w-[14px] h-[14px] m-[-7px_0_0_-7px] border-[2px] border-solid border-[color:#fff] rounded-full shadow-[0_0_0_1px_rgba(0,_0,_0,_.35),_var(--shadow-sm)] pointer-events-none",
  "rows": "flex items-center gap-[10px]",
  "preview": "flex-none w-[34px] h-[34px] rounded-sm border border-solid border-border-strong [background:linear-gradient(var(--lui-cp-color),_var(--lui-cp-color)),_var(--lui-cp-checker)] [background-size:auto,_10px_10px,_10px_10px] [background-position:0_0,_0_0,_5px_5px]",
  "sliders": "flex-1 min-w-0 flex flex-col gap-[8px]",
  "bar": "relative h-[10px] rounded-full cursor-pointer [touch-action:none] outline-none focus-visible:shadow-ring",
  "hue": "bg-[linear-gradient(to_right,_#f00_0%,_#ff0_16.66%,_#0f0_33.33%,_#0ff_50%,_#00f_66.66%,_#f0f_83.33%,_#f00_100%)]",
  "alpha": "[background:linear-gradient(to_right,_transparent,_var(--lui-cp-solid)),_var(--lui-cp-checker)] [background-size:auto,_8px_8px,_8px_8px] [background-position:0_0,_0_0,_4px_4px]",
  "bar-thumb": "absolute top-[50%] w-[14px] h-[14px] m-[-7px_0_0_-7px] border-[2px] border-solid border-[color:#fff] rounded-full shadow-[0_0_0_1px_rgba(0,_0,_0,_.35),_var(--shadow-sm)] pointer-events-none",
  "foot": "flex gap-[6px]",
  "input": "flex-1 min-w-0 h-[calc(32px_*_var(--density))] py-0 px-[9px] border border-solid border-border-strong rounded-sm bg-surface text-text text-[13px] tabular-nums uppercase outline-none [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus:border-accent focus:shadow-ring",
  "pipet": "grid place-items-center flex-none w-[calc(32px_*_var(--density))] h-[calc(32px_*_var(--density))] p-0 border border-solid border-border-strong rounded-sm bg-surface text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text focus-visible:shadow-ring focus-visible:outline-none",
  "presets": "grid grid-cols-[repeat(6,_1fr)] gap-[6px] pt-[2px] border-t border-solid border-t-border mt-[2px]",
  "preset": "h-[20px] p-0 border border-solid border-border-strong rounded-xs cursor-pointer [background:linear-gradient(var(--lui-cp-color),_var(--lui-cp-color)),_var(--lui-cp-checker)] [background-size:auto,_8px_8px,_8px_8px] [background-position:0_0,_0_0,_4px_4px] [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] hover:[transform:translateY(-1px)] data-[active]:shadow-[0_0_0_2px_var(--surface),_0_0_0_4px_var(--accent)] focus-visible:outline-none focus-visible:shadow-ring motion-reduce:hover:[transform:none]",
};

/* ------------------------------ kleurwiskunde ------------------------------ */

interface Hsv {
  h: number;
  s: number;
  v: number;
}

/** Klemt een getal tussen min en max. */
const klem = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Zet HSV (h 0-360, s/v 0-1) om naar {r,g,b} met 0-255. */
function hsvNaarRgb({ h, s, v }: Hsv) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const sector = Math.floor(h / 60) % 6;
  const [r, g, b] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][sector < 0 ? sector + 6 : sector];
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/** Zet {r,g,b} 0-255 om naar HSV. */
function rgbNaarHsv(r: number, g: number, b: number): Hsv {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rr) h = 60 * (((gg - bb) / d) % 6);
    else if (max === gg) h = 60 * ((bb - rr) / d + 2);
    else h = 60 * ((rr - gg) / d + 4);
  }
  if (h < 0) h += 360;
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

const naarHex2 = (n: number) => klem(Math.round(n), 0, 255).toString(16).padStart(2, "0");

/** Bouwt "#rrggbb" of "#rrggbbaa" wanneer alpha kleiner is dan 1. */
function hsvNaarHex(hsv: Hsv, alpha = 1) {
  const { r, g, b } = hsvNaarRgb(hsv);
  const basis = `#${naarHex2(r)}${naarHex2(g)}${naarHex2(b)}`;
  return alpha >= 1 ? basis : `${basis}${naarHex2(alpha * 255)}`;
}

/** Leest "#rgb", "#rgba", "#rrggbb" of "#rrggbbaa". Geeft null bij onzin. */
function hexNaarHsva(hex: string): { hsv: Hsv; a: number } | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return { hsv: rgbNaarHsv(r, g, b), a };
}

/** Publieke helper: zet een hexkleur om naar "rgb(...)" of "rgba(...)". */
export function hexToRgbString(hex: string): string | null {
  const gelezen = hexNaarHsva(hex);
  if (!gelezen) return null;
  const { r, g, b } = hsvNaarRgb(gelezen.hsv);
  return gelezen.a >= 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${gelezen.a.toFixed(2)})`;
}

/* --------------------------------- sleep --------------------------------- */

/** Volgt pointer-drag binnen een element en geeft posities van 0 tot 1 terug. */
function useSleep(
  ref: React.RefObject<HTMLElement | null>,
  onVerplaats: (x: number, y: number) => void,
  disabled?: boolean
) {
  const bewaar = React.useRef(onVerplaats);
  bewaar.current = onVerplaats;

  return React.useCallback(
    (event: React.PointerEvent) => {
      if (disabled || event.button !== 0) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const meet = (clientX: number, clientY: number) =>
        bewaar.current(
          klem((clientX - rect.left) / rect.width, 0, 1),
          klem((clientY - rect.top) / rect.height, 0, 1)
        );
      el.setPointerCapture(event.pointerId);
      meet(event.clientX, event.clientY);
      const beweeg = (e: PointerEvent) => meet(e.clientX, e.clientY);
      const stop = () => {
        el.removeEventListener("pointermove", beweeg);
        el.removeEventListener("pointerup", stop);
        el.removeEventListener("pointercancel", stop);
      };
      el.addEventListener("pointermove", beweeg);
      el.addEventListener("pointerup", stop);
      el.addEventListener("pointercancel", stop);
    },
    [ref, disabled]
  );
}

/* ------------------------------- component ------------------------------- */

export const COLOR_PICKER_PRESETS = [
  "#0f172a",
  "#475569",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#ffffff",
];

export interface ColorPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Hexkleur, bv. "#3b82f6" of "#3b82f680" met alpha. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Extra schuif voor doorzichtigheid. */
  alpha?: boolean;
  /** Vaste kleuren onderaan. Geef een lege array om ze te verbergen. */
  presets?: string[];
  /** Hexveld verbergen. */
  hideInput?: boolean;
  /** Pipetknop tonen wanneer de browser EyeDropper ondersteunt. */
  eyeDropper?: boolean;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Toegankelijke naam voor het kleurvlak. */
  label?: string;
}

/**
 * ColorPicker — kleurvlak met tint- en alphaschuif, hexveld en vaste kleuren.
 * Werkt met muis, touch en toetsenbord: pijltjes verplaatsen de greep, Shift
 * maakt grotere stappen, Home en End springen naar de uitersten.
 */
export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>(
  function ColorPicker(
    {
      value,
      defaultValue = "#3b82f6",
      onValueChange,
      alpha = false,
      presets = COLOR_PICKER_PRESETS,
      hideInput,
      eyeDropper = true,
      size = "md",
      disabled,
      label = "Kleur",
      className,
      ...props
    },
    ref
  ) {
    const [hex, setHex] = useControllableState<string>({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const gelezen = React.useMemo(() => hexNaarHsva(hex ?? "") ?? { hsv: { h: 217, s: 0.76, v: 0.96 }, a: 1 }, [hex]);

    /* Tint en verzadiging apart bijhouden: bij zwart of wit gaat de tint anders
       verloren zodra je de greep naar een rand sleept. */
    const [hsv, setHsv] = React.useState<Hsv>(gelezen.hsv);
    const laatste = React.useRef(hex);
    if (laatste.current !== hex) {
      laatste.current = hex;
      const nieuw = hexNaarHsva(hex ?? "");
      if (nieuw && hsvNaarHex(hsv, gelezen.a).toLowerCase() !== (hex ?? "").toLowerCase()) {
        if (nieuw.hsv.s > 0 && nieuw.hsv.v > 0) setHsv(nieuw.hsv);
        else setHsv((v) => ({ h: v.h, s: nieuw.hsv.s, v: nieuw.hsv.v }));
      }
    }

    const a = gelezen.a;
    const zet = (volgende: Hsv, alphaWaarde = a) => {
      setHsv(volgende);
      setHex(hsvNaarHex(volgende, alpha ? alphaWaarde : 1));
    };

    const vlak = React.useRef<HTMLDivElement>(null);
    const opVlak = useSleep(
      vlak,
      (x, y) => zet({ h: hsv.h, s: x, v: 1 - y }),
      disabled
    );

    const tintBalk = React.useRef<HTMLDivElement>(null);
    const opTint = useSleep(tintBalk, (x) => zet({ ...hsv, h: x * 360 }), disabled);

    const alphaBalk = React.useRef<HTMLDivElement>(null);
    const opAlpha = useSleep(alphaBalk, (x) => zet(hsv, x), disabled);

    /* Toetsenbord op het kleurvlak. */
    const vlakToets = (e: React.KeyboardEvent) => {
      if (disabled) return;
      const stap = e.shiftKey ? 0.1 : 0.02;
      const acties: Record<string, () => void> = {
        ArrowRight: () => zet({ ...hsv, s: klem(hsv.s + stap, 0, 1) }),
        ArrowLeft: () => zet({ ...hsv, s: klem(hsv.s - stap, 0, 1) }),
        ArrowUp: () => zet({ ...hsv, v: klem(hsv.v + stap, 0, 1) }),
        ArrowDown: () => zet({ ...hsv, v: klem(hsv.v - stap, 0, 1) }),
        Home: () => zet({ ...hsv, s: 0, v: 1 }),
        End: () => zet({ ...hsv, s: 1, v: 1 }),
      };
      const actie = acties[e.key];
      if (actie) {
        e.preventDefault();
        actie();
      }
    };

    const balkToets = (e: React.KeyboardEvent, soort: "hue" | "alpha") => {
      if (disabled) return;
      const groot = e.shiftKey;
      const stap = soort === "hue" ? (groot ? 30 : 2) : groot ? 0.1 : 0.02;
      const huidig = soort === "hue" ? hsv.h : a;
      const max = soort === "hue" ? 360 : 1;
      let volgende: number | null = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") volgende = klem(huidig + stap, 0, max);
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") volgende = klem(huidig - stap, 0, max);
      if (e.key === "Home") volgende = 0;
      if (e.key === "End") volgende = max;
      if (volgende === null) return;
      e.preventDefault();
      if (soort === "hue") zet({ ...hsv, h: volgende });
      else zet(hsv, volgende);
    };

    /* Hexveld: tijdens het typen vrij laten, pas overnemen als het klopt. */
    const [tekst, setTekst] = React.useState<string | null>(null);
    const veldWaarde = tekst ?? (hex ?? "").toUpperCase();
    const veldWijzig = (ruw: string) => {
      setTekst(ruw);
      const gelezenVeld = hexNaarHsva(ruw);
      if (!gelezenVeld) return;
      setHsv(
        gelezenVeld.hsv.s > 0 && gelezenVeld.hsv.v > 0
          ? gelezenVeld.hsv
          : { ...hsv, s: gelezenVeld.hsv.s, v: gelezenVeld.hsv.v }
      );
      setHex(hsvNaarHex(gelezenVeld.hsv, alpha ? gelezenVeld.a : 1));
    };

    const [heeftPipet, setHeeftPipet] = React.useState(false);
    React.useEffect(() => {
      setHeeftPipet(typeof window !== "undefined" && "EyeDropper" in window);
    }, []);

    const pipet = async () => {
      try {
        const Dropper = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
        const resultaat = await new Dropper().open();
        const gekozen = hexNaarHsva(resultaat.sRGBHex);
        if (gekozen) zet(gekozen.hsv, a);
      } catch {
        /* geannuleerd */
      }
    };

    const tintKleur = hsvNaarHex({ h: hsv.h, s: 1, v: 1 });
    const vol = hsvNaarHex(hsv, 1);

    return (
      <div
        ref={ref}
        className={cn("[--lui-cp-w:calc(232px_*_var(--density))] [--lui-cp-checker:linear-gradient(45deg,_var(--surface-3)_25%,_transparent_25%,_transparent_75%,_var(--surface-3)_75%),_linear-gradient(45deg,_var(--surface-3)_25%,_transparent_25%,_transparent_75%,_var(--surface-3)_75%)] flex flex-col gap-[10px] w-[var(--lui-cp-w)] p-[10px] border border-solid border-border rounded-md bg-surface text-text data-[disabled]:opacity-[.55] data-[disabled]:pointer-events-none", `${KLASSEN_COLORPICKER[String(size)] ?? ""}`, className)}
        data-disabled={disabled ? "" : undefined}
        {...props}
      >
        <div
          ref={vlak}
          className="relative h-[calc(148px_*_var(--density))] rounded-sm [cursor:crosshair] [touch-action:none] outline-none overflow-hidden [.ui-colorpicker-lg_&]:h-[calc(180px_*_var(--density))] [.ui-colorpicker-sm_&]:h-[calc(120px_*_var(--density))] focus-visible:shadow-ring"
          style={{ background: tintKleur }}
          onPointerDown={opVlak}
          onKeyDown={vlakToets}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuetext={`${hex}`}
          aria-disabled={disabled || undefined}
        >
          <span className="absolute inset-0 rounded-[inherit] pointer-events-none bg-[linear-gradient(to_right,_#fff,_rgba(255,_255,_255,_0))]" />
          <span className="absolute inset-0 rounded-[inherit] pointer-events-none bg-[linear-gradient(to_top,_#000,_rgba(0,_0,_0,_0))]" />
          <span
            className="absolute w-[14px] h-[14px] m-[-7px_0_0_-7px] border-[2px] border-solid border-[color:#fff] rounded-full shadow-[0_0_0_1px_rgba(0,_0,_0,_.35),_var(--shadow-sm)] pointer-events-none"
            style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: vol }}
          />
        </div>

        <div className="flex items-center gap-[10px]">
          <span className="flex-none w-[34px] h-[34px] rounded-sm border border-solid border-border-strong [background:linear-gradient(var(--lui-cp-color),_var(--lui-cp-color)),_var(--lui-cp-checker)] [background-size:auto,_10px_10px,_10px_10px] [background-position:0_0,_0_0,_5px_5px]" style={{ ["--lui-cp-color" as string]: hex }} />
          <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
            <div
              ref={tintBalk}
              className="relative h-[10px] rounded-full cursor-pointer [touch-action:none] outline-none focus-visible:shadow-ring bg-[linear-gradient(to_right,_#f00_0%,_#ff0_16.66%,_#0f0_33.33%,_#0ff_50%,_#00f_66.66%,_#f0f_83.33%,_#f00_100%)]"
              onPointerDown={opTint}
              onKeyDown={(e) => balkToets(e, "hue")}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label="Tint"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv.h)}
              aria-disabled={disabled || undefined}
            >
              <span className="absolute top-[50%] w-[14px] h-[14px] m-[-7px_0_0_-7px] border-[2px] border-solid border-[color:#fff] rounded-full shadow-[0_0_0_1px_rgba(0,_0,_0,_.35),_var(--shadow-sm)] pointer-events-none" style={{ left: `${(hsv.h / 360) * 100}%`, background: tintKleur }} />
            </div>
            {alpha ? (
              <div
                ref={alphaBalk}
                className="relative h-[10px] rounded-full cursor-pointer [touch-action:none] outline-none focus-visible:shadow-ring [background:linear-gradient(to_right,_transparent,_var(--lui-cp-solid)),_var(--lui-cp-checker)] [background-size:auto,_8px_8px,_8px_8px] [background-position:0_0,_0_0,_4px_4px]"
                style={{ ["--lui-cp-solid" as string]: vol }}
                onPointerDown={opAlpha}
                onKeyDown={(e) => balkToets(e, "alpha")}
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-label="Doorzichtigheid"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(a * 100)}
                aria-disabled={disabled || undefined}
              >
                <span className="absolute top-[50%] w-[14px] h-[14px] m-[-7px_0_0_-7px] border-[2px] border-solid border-[color:#fff] rounded-full shadow-[0_0_0_1px_rgba(0,_0,_0,_.35),_var(--shadow-sm)] pointer-events-none" style={{ left: `${a * 100}%`, background: hex }} />
              </div>
            ) : null}
          </div>
        </div>

        {hideInput && !(eyeDropper && heeftPipet) ? null : (
          <div className="flex gap-[6px]">
            {hideInput ? null : (
              <input
                className="flex-1 min-w-0 h-[calc(32px_*_var(--density))] py-0 px-[9px] border border-solid border-border-strong rounded-sm bg-surface text-text text-[13px] tabular-nums uppercase outline-none [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus:border-accent focus:shadow-ring"
                value={veldWaarde}
                onChange={(e) => veldWijzig(e.target.value)}
                onBlur={() => setTekst(null)}
                spellCheck={false}
                autoComplete="off"
                disabled={disabled}
                aria-label="Hexkleur"
              />
            )}
            {eyeDropper && heeftPipet ? (
              <button
                type="button"
                className="grid place-items-center flex-none w-[calc(32px_*_var(--density))] h-[calc(32px_*_var(--density))] p-0 border border-solid border-border-strong rounded-sm bg-surface text-text-2 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:text-text focus-visible:shadow-ring focus-visible:outline-none"
                onClick={pipet}
                disabled={disabled}
                aria-label="Kleur van het scherm kiezen"
              >
                <Icon name="pipette" size={16} />
              </button>
            ) : null}
          </div>
        )}

        {presets.length ? (
          <div className="grid grid-cols-[repeat(6,_1fr)] gap-[6px] pt-[2px] border-t border-solid border-t-border mt-[2px]" role="group" aria-label="Vaste kleuren">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                className="h-[20px] p-0 border border-solid border-border-strong rounded-xs cursor-pointer [background:linear-gradient(var(--lui-cp-color),_var(--lui-cp-color)),_var(--lui-cp-checker)] [background-size:auto,_8px_8px,_8px_8px] [background-position:0_0,_0_0,_4px_4px] [transition:transform_var(--dur-fast),_box-shadow_var(--dur-fast)] hover:[transform:translateY(-1px)] data-[active]:shadow-[0_0_0_2px_var(--surface),_0_0_0_4px_var(--accent)] focus-visible:outline-none focus-visible:shadow-ring motion-reduce:hover:[transform:none]"
                style={{ ["--lui-cp-color" as string]: preset }}
                data-active={(hex ?? "").toLowerCase() === preset.toLowerCase() ? "" : undefined}
                onClick={() => {
                  const gekozen = hexNaarHsva(preset);
                  if (gekozen) zet(gekozen.hsv, gekozen.a);
                }}
                disabled={disabled}
                aria-label={preset}
              />
            ))}
          </div>
        ) : null}
      </div>
    );
  }
);
