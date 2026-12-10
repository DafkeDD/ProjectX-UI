"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface PinPadTexts {
  /** {n} en {total} worden ingevuld. */
  progress: string;
  delete: string;
  wrong: React.ReactNode;
  unlocked: React.ReactNode;
}

export interface PinPadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onChange"> {
  /** Aantal cijfers. */
  length?: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /**
   * Wordt aangeroepen zodra alle cijfers er staan. Geef true terug (of een
   * Promise met true) als de code klopt; anders schudden de bolletjes en begint het opnieuw.
   */
  onComplete?: (code: string) => boolean | void | Promise<boolean | void>;
  onChange?: (code: string) => void;
  /** Letters onder de cijfers, zoals op een telefoon. */
  letters?: boolean;
  /** Toont het slotje bovenaan, dat opengaat bij de juiste code. */
  lock?: boolean;
  disabled?: boolean;
  texts?: Partial<PinPadTexts>;
}

const TEKST: PinPadTexts = { progress: "{n} van {total} cijfers ingevuld", delete: "Wissen", wrong: "Foute code, probeer opnieuw", unlocked: "Ontgrendeld" };
const LETTERS: Record<string, string> = { "2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz" };

/**
 * PinPad — cijferklavier met bolletjes. Tik de cijfers of typ ze; een foute code laat
 * de bolletjes schudden, de juiste maakt ze groen en opent het slotje.
 */
export const PinPad = React.forwardRef<HTMLDivElement, PinPadProps>(function PinPad(
  { length = 4, title, description, onComplete, onChange, letters = true, lock = true, disabled, texts, className, onKeyDown, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [code, setCode] = React.useState("");
  const [staat, setStaat] = React.useState<"idle" | "checking" | "error" | "success">("idle");
  const [gedrukt, setGedrukt] = React.useState<string | null>(null);
  const bezig = staat === "checking" || staat === "success" || disabled;

  const zet = (nieuw: string) => {
    setCode(nieuw);
    onChange?.(nieuw);
  };

  const controleer = async (volledig: string) => {
    setStaat("checking");
    const ok = await onComplete?.(volledig);
    if (ok === true) {
      setStaat("success");
      return;
    }
    setStaat("error");
    window.setTimeout(() => {
      zet("");
      setStaat("idle");
    }, 450);
  };

  const typ = (cijfer: string) => {
    if (bezig || staat === "error" || code.length >= length) return;
    const nieuw = code + cijfer;
    zet(nieuw);
    if (nieuw.length === length) void controleer(nieuw);
  };
  const wis = () => {
    if (bezig || staat === "error" || !code) return;
    zet(code.slice(0, -1));
  };

  const flits = (toets: string) => {
    setGedrukt(toets);
    window.setTimeout(() => setGedrukt((g) => (g === toets ? null : g)), 160);
  };

  return (
    <div
      ref={ref}
      className={cn("ui-pinpad grid [justify-items:center] gap-[6px] w-full max-w-[300px] py-[22px] px-[18px] outline-none", className)}
      data-state={staat}
      role="group"
      aria-label={typeof title === "string" ? title : undefined}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          flits(e.key);
          typ(e.key);
        } else if (e.key === "Backspace") {
          e.preventDefault();
          flits("wis");
          wis();
        }
      }}
      {...rest}
    >
      {lock && (
        <span className="grid place-items-center w-[46px] h-[46px] mb-[6px] rounded-full bg-surface-2 text-text-2 [transition:background_var(--dur-slow),_color_var(--dur-slow)] [.ui-pinpad[data-state='success']_&]:bg-[color:color-mix(in_oklab,_var(--green)_16%,_var(--surface))] [.ui-pinpad[data-state='success']_&]:text-green" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <path className="[transform-origin:16px_11px] [transition:transform_.4s_var(--ease-pop)] [.ui-pinpad[data-state='success']_&]:[transform:translateY(-3px)_rotate(28deg)] motion-reduce:[transition:none]" d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" />
          </svg>
        </span>
      )}
      {title && <p className="m-0 text-[17px] font-bold text-text text-center">{title}</p>}
      {description && <p className="m-0 text-[12.5px] text-text-3 text-center">{description}</p>}
      <div className="flex gap-[12px] m-[16px_0_18px] [.ui-pinpad[data-state='error']_&]:[animation:lui-pinpad-schud_.42s_var(--ease)] motion-reduce:[.ui-pinpad[data-state='error']_&]:[animation:none]" role="status" aria-live="polite">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="w-[12px] h-[12px] rounded-full border-[1.5px] border-solid border-border-strong bg-transparent [transition:background_var(--dur)_var(--ease),_border-color_var(--dur),_transform_var(--dur)_var(--ease-pop)] data-[filled]:bg-text data-[filled]:border-text data-[filled]:[transform:scale(1.1)] [.ui-pinpad[data-state='error']_&]:data-[filled]:bg-red [.ui-pinpad[data-state='error']_&]:data-[filled]:border-red [.ui-pinpad[data-state='success']_&]:bg-green [.ui-pinpad[data-state='success']_&]:border-green motion-reduce:[transition:none]" data-filled={i < code.length ? "" : undefined} aria-hidden="true" />
        ))}
        <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">
          {staat === "error" ? t.wrong : staat === "success" ? t.unlocked : t.progress.replace("{n}", String(code.length)).replace("{total}", String(length))}
        </span>
      </div>
      <div className="grid grid-cols-[repeat(3,_64px)] gap-y-[12px] gap-x-[22px]">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "wis"].map((toets, i) =>
          toets === "" ? (
            <span key={i} aria-hidden="true" />
          ) : toets === "wis" ? (
            <button key={i} type="button" className="grid place-items-center [align-content:center] w-[64px] h-[64px] p-0 rounded-full border border-solid border-transparent bg-transparent text-text cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast),_transform_var(--dur-fast)] hover:bg-surface-2 active:bg-surface-3 active:border-border-strong active:[transform:scale(.94)] data-[pressed]:bg-surface-3 data-[pressed]:border-border-strong data-[pressed]:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-default data-[kind=delete]:text-text-2 motion-reduce:[transition:none]" data-kind="delete" data-pressed={gedrukt === "wis" ? "" : undefined} disabled={disabled} onClick={wis} aria-label={t.delete}>
              <Icon name="arrowLeft" size={18} />
            </button>
          ) : (
            <button key={i} type="button" className="grid place-items-center [align-content:center] w-[64px] h-[64px] p-0 rounded-full border border-solid border-transparent bg-transparent text-text cursor-pointer [transition:background_var(--dur-fast),_border-color_var(--dur-fast),_transform_var(--dur-fast)] hover:bg-surface-2 active:bg-surface-3 active:border-border-strong active:[transform:scale(.94)] data-[pressed]:bg-surface-3 data-[pressed]:border-border-strong data-[pressed]:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-default data-[kind=delete]:text-text-2 motion-reduce:[transition:none]" data-pressed={gedrukt === toets ? "" : undefined} disabled={disabled} onClick={() => typ(toets)} aria-label={toets}>
              <span className="text-[24px] font-medium leading-[1]">{toets}</span>
              {letters && <span className="min-h-[10px] mt-[2px] text-[8.5px] font-[650] tracking-[.14em] uppercase text-text-3" aria-hidden="true">{LETTERS[toets] ?? ""}</span>}
            </button>
          )
        )}
      </div>
    </div>
  );
});
