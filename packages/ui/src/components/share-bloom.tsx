"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import type { IconName } from "../icons/icons";

export interface ShareBloomOption {
  /** Naam voor schermlezers en in de bevestiging. */
  label: string;
  icon: IconName | React.ReactNode;
  onSelect?: () => boolean | void | Promise<boolean | void>;
}

export interface ShareBloomProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  options?: ShareBloomOption[];
  label?: React.ReactNode;
  closeLabel?: React.ReactNode;
  /** Krijgt de gekozen optie mee. */
  sentLabel?: (option: string) => React.ReactNode;
  /** Afstand van de knoppen tot het midden, in px. */
  radius?: number;
  resetAfter?: number;
  tone?: "blue" | "accent" | "green" | "violet";
}

const STANDAARD: ShareBloomOption[] = [
  { label: "Link", icon: "link" },
  { label: "E-mail", icon: "mail" },
  { label: "Bericht", icon: "send" },
  { label: "In de buurt", icon: "globe" },
];

/**
 * ShareBloom — de deelknop bloeit open: de opties waaieren in een boog boven de knop uit.
 * Kies er een en de knop bevestigt "Gedeeld via …". Escape of Sluiten klapt dicht.
 */
export const ShareBloom = React.forwardRef<HTMLDivElement, ShareBloomProps>(function ShareBloom(
  {
    options = STANDAARD,
    label = "Delen",
    closeLabel = "Sluiten",
    sentLabel = (optie) => `Gedeeld via ${optie}`,
    radius = 84,
    resetAfter = 2200,
    tone = "blue",
    className,
    ...rest
  },
  ref
) {
  const [stage, setStage] = React.useState<"closed" | "open" | "sent">("closed");
  const [gekozen, setGekozen] = React.useState("");
  const hoofd = React.useRef<HTMLButtonElement>(null);
  const eerste = React.useRef<HTMLButtonElement>(null);
  const terug = React.useRef<number | undefined>(undefined);
  const menuId = React.useId();
  React.useEffect(() => () => window.clearTimeout(terug.current), []);
  React.useEffect(() => {
    if (stage === "open") eerste.current?.focus();
  }, [stage]);

  // Boog van 200° tot 340°: links-boven naar rechts-boven.
  const hoeken = options.map((_, i) => {
    const t = options.length === 1 ? 0.5 : i / (options.length - 1);
    const graden = 200 + t * 140;
    const rad = (graden * Math.PI) / 180;
    return { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius * 0.82 };
  });

  async function kies(optie: ShareBloomOption) {
    const ok = (await optie.onSelect?.()) !== false;
    if (!ok) return;
    setGekozen(optie.label);
    setStage("sent");
    hoofd.current?.focus();
    if (resetAfter > 0) terug.current = window.setTimeout(() => setStage("closed"), resetAfter);
  }

  function sluit() {
    setStage("closed");
    hoofd.current?.focus();
  }

  return (
    <div
      ref={ref}
      className={cn("lui-bloom", `lui-bloom-${tone}`, className)}
      data-state={stage}
      style={{ ["--lui-bloom-r" as string]: `${radius}px` }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && stage === "open") {
          event.stopPropagation();
          sluit();
        }
      }}
      {...rest}
    >
      <div className="lui-bloom-options" id={menuId} role="group" aria-label={typeof label === "string" ? label : "Delen"} hidden={stage !== "open"}>
        {options.map((optie, i) => (
          <button
            key={optie.label}
            ref={i === 0 ? eerste : undefined}
            type="button"
            className="lui-bloom-option"
            aria-label={optie.label}
            title={optie.label}
            style={{ ["--x" as string]: `${hoeken[i].x}px`, ["--y" as string]: `${hoeken[i].y}px`, transitionDelay: `${i * 40}ms` }}
            onClick={() => void kies(optie)}
          >
            {typeof optie.icon === "string" ? <Icon name={optie.icon as IconName} size={17} /> : optie.icon}
          </button>
        ))}
      </div>
      <button
        ref={hoofd}
        type="button"
        className="lui-bloom-btn"
        aria-expanded={stage === "open"}
        aria-controls={menuId}
        disabled={stage === "sent"}
        onClick={() => (stage === "open" ? sluit() : setStage("open"))}
      >
        {stage === "closed" && <><Icon name="share" size={16} />{label}</>}
        {stage === "open" && <><Icon name="x" size={16} />{closeLabel}</>}
        {stage === "sent" && <><Icon name="check" size={16} />{sentLabel(gekozen)}</>}
      </button>
      <span className="lui-sr-only" role="status" aria-live="polite">{stage === "sent" ? sentLabel(gekozen) : ""}</span>
    </div>
  );
});
