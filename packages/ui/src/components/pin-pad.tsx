"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-pinpad", className)}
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
        <span className="lui-pinpad-lock" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26">
            <path className="lui-pinpad-shackle" d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" />
          </svg>
        </span>
      )}
      {title && <p className="lui-pinpad-title">{title}</p>}
      {description && <p className="lui-pinpad-desc">{description}</p>}
      <div className="lui-pinpad-dots" role="status" aria-live="polite">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="lui-pinpad-dot" data-filled={i < code.length ? "" : undefined} aria-hidden="true" />
        ))}
        <span className="lui-sr-only">
          {staat === "error" ? t.wrong : staat === "success" ? t.unlocked : t.progress.replace("{n}", String(code.length)).replace("{total}", String(length))}
        </span>
      </div>
      <div className="lui-pinpad-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "wis"].map((toets, i) =>
          toets === "" ? (
            <span key={i} aria-hidden="true" />
          ) : toets === "wis" ? (
            <button key={i} type="button" className="lui-pinpad-key" data-kind="delete" data-pressed={gedrukt === "wis" ? "" : undefined} disabled={disabled} onClick={wis} aria-label={t.delete}>
              <Icon name="arrowLeft" size={18} />
            </button>
          ) : (
            <button key={i} type="button" className="lui-pinpad-key" data-pressed={gedrukt === toets ? "" : undefined} disabled={disabled} onClick={() => typ(toets)} aria-label={toets}>
              <span className="lui-pinpad-num">{toets}</span>
              {letters && <span className="lui-pinpad-letters" aria-hidden="true">{LETTERS[toets] ?? ""}</span>}
            </button>
          )
        )}
      </div>
    </div>
  );
});
