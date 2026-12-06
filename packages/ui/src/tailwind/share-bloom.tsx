"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import type { IconName } from "../icons/icons";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_BLOOM: Record<string, string> = {
  "accent": "[--lui-bloom-tone:var(--accent)]",
  "green": "[--lui-bloom-tone:var(--green)]",
  "violet": "[--lui-bloom-tone:var(--violet)]",
  "btn": "relative z-[1] inline-flex items-center justify-center gap-[8px] h-[46px] min-w-[130px] py-0 px-[22px] border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text shadow-xs text-sm font-semibold whitespace-nowrap [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-bloom[data-state='sent']_&]:bg-[color:var(--lui-bloom-tone)] [.ui-bloom[data-state='sent']_&]:border-transparent [.ui-bloom[data-state='sent']_&]:text-text-inv [.ui-bloom[data-state='sent']_&]:cursor-default [.ui-bloom[data-state='sent']_&]:[animation:lui-bloom-pop_.45s_var(--ease-pop)]",
  "options": "absolute left-[50%] top-[50%] w-0 h-0 [&[hidden]]:block [&[hidden]]:invisible",
  "option": "absolute left-[-21px] top-[-21px] grid place-items-center w-[42px] h-[42px] p-0 border border-solid border-border rounded-full cursor-pointer bg-surface text-text-2 shadow-md opacity-[0] [transform:translate(0,_0)_scale(.4)] [transition:transform_var(--dur-slow)_var(--ease-pop),_opacity_var(--dur)_var(--ease),_background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease)] [.ui-bloom[data-state='open']_&]:opacity-[1] [.ui-bloom[data-state='open']_&]:[transform:translate(var(--x),_var(--y))_scale(1)] hover:bg-[color:var(--lui-bloom-tone)] hover:text-text-inv hover:border-transparent focus-visible:outline-none focus-visible:shadow-ring",
};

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
      className={cn("ui-bloom [--lui-bloom-tone:var(--blue)] relative inline-flex justify-center motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", `${KLASSEN_BLOOM[String(tone)] ?? ""}`, className)}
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
      <div className="absolute left-[50%] top-[50%] w-0 h-0 [&[hidden]]:block [&[hidden]]:invisible" id={menuId} role="group" aria-label={typeof label === "string" ? label : "Delen"} hidden={stage !== "open"}>
        {options.map((optie, i) => (
          <button
            key={optie.label}
            ref={i === 0 ? eerste : undefined}
            type="button"
            className="absolute left-[-21px] top-[-21px] grid place-items-center w-[42px] h-[42px] p-0 border border-solid border-border rounded-full cursor-pointer bg-surface text-text-2 shadow-md opacity-[0] [transform:translate(0,_0)_scale(.4)] [transition:transform_var(--dur-slow)_var(--ease-pop),_opacity_var(--dur)_var(--ease),_background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease)] [.ui-bloom[data-state='open']_&]:opacity-[1] [.ui-bloom[data-state='open']_&]:[transform:translate(var(--x),_var(--y))_scale(1)] hover:bg-[color:var(--lui-bloom-tone)] hover:text-text-inv hover:border-transparent focus-visible:outline-none focus-visible:shadow-ring"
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
        className="relative z-[1] inline-flex items-center justify-center gap-[8px] h-[46px] min-w-[130px] py-0 px-[22px] border border-solid border-border rounded-full cursor-pointer bg-surface-2 text-text shadow-xs text-sm font-semibold whitespace-nowrap [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease)] hover:bg-surface-hover active:[transform:scale(.97)] focus-visible:outline-none focus-visible:shadow-ring [.ui-bloom[data-state='sent']_&]:bg-[color:var(--lui-bloom-tone)] [.ui-bloom[data-state='sent']_&]:border-transparent [.ui-bloom[data-state='sent']_&]:text-text-inv [.ui-bloom[data-state='sent']_&]:cursor-default [.ui-bloom[data-state='sent']_&]:[animation:lui-bloom-pop_.45s_var(--ease-pop)]"
        aria-expanded={stage === "open"}
        aria-controls={menuId}
        disabled={stage === "sent"}
        onClick={() => (stage === "open" ? sluit() : setStage("open"))}
      >
        {stage === "closed" && <><Icon name="share" size={16} />{label}</>}
        {stage === "open" && <><Icon name="x" size={16} />{closeLabel}</>}
        {stage === "sent" && <><Icon name="check" size={16} />{sentLabel(gekozen)}</>}
      </button>
      <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0" role="status" aria-live="polite">{stage === "sent" ? sentLabel(gekozen) : ""}</span>
    </div>
  );
});
