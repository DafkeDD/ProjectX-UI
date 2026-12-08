"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState, useEscapeKey, useOutsideClick } from "../lib/hooks";

export interface ReactionPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** De reacties in het lade, bv. emoji. */
  options?: string[];
  /** Jouw eigen reacties (controlled). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Reacties van anderen, per reactie het aantal. Jouw keuze komt er telkens één bij. */
  counts?: Record<string, number>;
  /** Naam van de knop die het lade opent. */
  addLabel?: string;
}

const STANDAARD = ["❤️", "👍", "🎉", "😂", "😮", "🔥"];

/**
 * ReactionPicker — reageer op een bericht: de knop met het smiley-tje opent een lade met
 * reacties die één voor één opspringen. Een keuze wordt een chip met teller; nog eens klikken
 * neemt hem terug.
 */
export const ReactionPicker = React.forwardRef<HTMLDivElement, ReactionPickerProps>(function ReactionPicker(
  { options = STANDAARD, value, defaultValue = [], onValueChange, counts = {}, addLabel = "Reactie toevoegen", className, children, ...rest },
  ref
) {
  const [mijn, setMijn] = useControllableState<string[]>({ value, defaultValue, onChange: onValueChange });
  const [open, setOpen] = React.useState(false);
  const balk = React.useRef<HTMLDivElement>(null);
  const knop = React.useRef<HTMLButtonElement>(null);
  const lade = React.useRef<HTMLDivElement>(null);

  const sluit = (focus = true) => {
    setOpen(false);
    if (focus) knop.current?.focus();
  };
  useEscapeKey(() => sluit(), open);
  useOutsideClick([balk], () => sluit(false), open);
  React.useEffect(() => {
    if (open) lade.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [open]);

  const wissel = (r: string) => setMijn(mijn.includes(r) ? mijn.filter((x) => x !== r) : [...mijn, r]);
  const aantal = (r: string) => (counts[r] ?? 0) + (mijn.includes(r) ? 1 : 0);
  const zichtbaar = [...new Set([...Object.keys(counts), ...mijn])].filter((r) => aantal(r) > 0);

  return (
    <div ref={ref} className={cn("inline-flex flex-col items-start gap-[6px]", className)} {...rest}>
      {children && <div className="py-[8px] px-[14px] rounded-lg [border-bottom-left-radius:var(--r-xs)] bg-surface-3 text-text text-sm font-[550]">{children}</div>}
      <div ref={balk} className="relative flex flex-wrap items-center gap-[6px]">
        <button
          ref={knop}
          type="button"
          className="inline-flex items-center gap-[5px] h-[30px] py-0 px-[9px] border border-solid border-border rounded-full bg-surface text-text-2 text-[13px] cursor-pointer [transition:background_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring aria-expanded:bg-accent-tint aria-expanded:text-accent-active aria-expanded:border-accent-border"
          aria-label={addLabel}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Icon name="smile" size={16} />
        </button>
        {zichtbaar.map((r) => (
          <button
            key={r}
            type="button"
            className="inline-flex items-center gap-[5px] h-[30px] py-0 px-[9px] border border-solid border-border rounded-full bg-surface text-text-2 text-[13px] cursor-pointer [transition:background_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring [animation:lui-reactions-pop_.35s_var(--ease-pop)] aria-pressed:bg-accent aria-pressed:border-accent aria-pressed:text-accent-fg motion-reduce:[animation:none]"
            aria-pressed={mijn.includes(r)}
            aria-label={`${r} ${aantal(r)}`}
            onClick={() => wissel(r)}
          >
            <span aria-hidden="true">{r}</span>
            <span className="font-bold tabular-nums" aria-hidden="true">{aantal(r)}</span>
          </button>
        ))}
        {open && (
          <div
            ref={lade}
            className="absolute z-[5] bottom-[calc(100%_+_8px)] left-0 flex gap-[2px] p-[5px] border border-solid border-border rounded-full bg-surface shadow-lg [transform-origin:16px_100%] [animation:lui-reactions-tray_.25s_var(--ease-pop)] motion-reduce:[animation:none]"
            role="group"
            aria-label={addLabel}
            onKeyDown={(event) => {
              const stap = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
              if (!stap) return;
              event.preventDefault();
              const knoppen = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
              const i = knoppen.indexOf(document.activeElement as HTMLButtonElement);
              knoppen[(i + stap + knoppen.length) % knoppen.length]?.focus();
            }}
          >
            {options.map((r, i) => (
              <button
                key={r}
                type="button"
                className="grid place-items-center w-[36px] h-[36px] p-0 border-0 rounded-full bg-transparent text-[20px] leading-[1] cursor-pointer [animation:lui-reactions-pop_.35s_var(--ease-pop)_calc(var(--lui-rx-i,_0)_*_35ms)_both] [transition:transform_var(--dur-fast)_var(--ease-pop),_background_var(--dur-fast)_var(--ease)] hover:outline-none hover:[transform:translateY(-4px)_scale(1.2)] hover:bg-surface-3 focus-visible:outline-none focus-visible:[transform:translateY(-4px)_scale(1.2)] focus-visible:bg-surface-3 aria-pressed:bg-accent-tint motion-reduce:[animation:none]"
                aria-pressed={mijn.includes(r)}
                style={{ ["--lui-rx-i" as string]: i }}
                onClick={() => {
                  wissel(r);
                  sluit();
                }}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
