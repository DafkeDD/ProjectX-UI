"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <div ref={ref} className={cn("lui-reactions", className)} {...rest}>
      {children && <div className="lui-reactions-message">{children}</div>}
      <div ref={balk} className="lui-reactions-bar">
        <button
          ref={knop}
          type="button"
          className="lui-reactions-add"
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
            className="lui-reactions-chip"
            aria-pressed={mijn.includes(r)}
            aria-label={`${r} ${aantal(r)}`}
            onClick={() => wissel(r)}
          >
            <span aria-hidden="true">{r}</span>
            <span className="lui-reactions-count" aria-hidden="true">{aantal(r)}</span>
          </button>
        ))}
        {open && (
          <div
            ref={lade}
            className="lui-reactions-tray"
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
                className="lui-reactions-option"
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
