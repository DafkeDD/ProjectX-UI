"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon, type IconName } from "../icons/icon";
import { Slot, slotChildren } from "../lib/slot";

export type FxEffect =
  | "typewriter"
  | "rocket"
  | "swap"
  | "spark"
  | "circle"
  | "shine"
  | "flip"
  | "expand"
  | "badge"
  | "warp"
  | "ripple"
  | "glow"
  | "slide"
  | "press"
  | "float"
  | "border"
  | "liquid"
  | "dash"
  | "burst";

export interface FxButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Welke beweging bij hover en focus. */
  effect: FxEffect;
  /**
   * Tweede tekst: wat de typemachine intypt, wat op de achterkant van flip staat,
   * of wat verschijnt als expand openschuift.
   */
  hoverLabel?: string;
  /** Eigen icoon; elk effect heeft er anders een passend standaardicoon. */
  icon?: IconName;
  /** Kleurverloop van de gevulde varianten. */
  tone?: "accent" | "violet" | "sunset";
  size?: "sm" | "md" | "lg";
  /** Rendert het kind in plaats van een <button>, bv. een link. */
  asChild?: boolean;
}

const STANDAARD_ICOON: Partial<Record<FxEffect, IconName>> = {
  rocket: "send",
  swap: "send",
  circle: "chevronRight",
  expand: "sparkles",
  badge: "arrowRight",
  ripple: "play",
  glow: "send",
  slide: "arrowRight",
  press: "download",
  float: "heart",
  border: "arrowRight",
  liquid: "upload",
  dash: "sparkles",
  burst: "heart",
};

/** Welke effecten een gevulde knop zijn; de rest is een omlijnde. */
const GEVULD: FxEffect[] = ["rocket", "swap", "shine", "expand"];
/** Gevulde knoppen in één effen kleur, zonder verloop. */
const EFFEN: FxEffect[] = ["ripple", "glow", "press", "float"];

const VERLOOP = "bg-linear-[120deg,var(--lui-fx-a),var(--lui-fx-b)]";
const LABEL = "relative z-[1] inline-flex items-center";
/* Rond bolletje met een verloop dat bij hover uitgroeit (circle en badge). */
const BOL = cn(
  "relative z-[1] grid size-[calc(var(--lui-fx-h)-12px)] flex-none place-items-center rounded-full text-white",
  "before:absolute before:inset-0 before:-z-1 before:rounded-full before:content-['']",
  "before:bg-linear-[120deg,var(--lui-fx-a),var(--lui-fx-b)]",
  "before:transition-[inset,border-radius] before:duration-[var(--dur-slow)] before:ease-[var(--ease-out)]"
);
const SCHUIF = "transition-[transform,opacity] duration-[var(--dur)] ease-[var(--ease-out)]";

const BASIS = [
  "group/fx relative isolate inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap no-underline",
  "h-[var(--lui-fx-h)] rounded-full border-[1.5px] border-transparent px-5 text-sm font-[650]",
  "[--lui-fx-a:var(--accent)] [--lui-fx-b:var(--blue)] [--lui-fx-h:calc(40px*var(--density))]",
  "data-[tone=violet]:[--lui-fx-a:var(--violet)] data-[tone=violet]:[--lui-fx-b:var(--red)]",
  "data-[tone=sunset]:[--lui-fx-a:var(--amber)] data-[tone=sunset]:[--lui-fx-b:var(--red)]",
  "transition-[transform,box-shadow,color,background,border-color] duration-[var(--dur)] ease-[var(--ease)]",
  "focus-visible:shadow-ring focus-visible:outline-none active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50",
  "motion-reduce:!transition-none motion-reduce:before:!animate-none motion-reduce:after:!animate-none",
  "motion-reduce:**:!animate-none motion-reduce:**:!transition-none",
];
const MAAT = {
  sm: "[--lui-fx-h:calc(34px*var(--density))] px-4 text-[13px]",
  md: "",
  lg: "[--lui-fx-h:calc(48px*var(--density))] px-[26px] text-base",
};
const GEVULD_KLASSEN = cn(VERLOOP, "text-white shadow-[0_6px_18px_color-mix(in_oklab,var(--lui-fx-a)_32%,transparent)]");
const OMLIJND_KLASSEN = "border-border-strong bg-surface text-text";
const EFFEN_KLASSEN = "bg-[var(--lui-fx-a)] text-accent-fg";
const ICOON = "relative z-[1] inline-flex transition-transform duration-[var(--dur)] ease-[var(--ease-out)]";

/** Klassen op de knop zelf, per effect. */
const EFFECT: Record<FxEffect, string> = {
  typewriter: "fx-on:border-[var(--lui-fx-a)] fx-on:text-[var(--lui-fx-a)]",
  rocket: "fx-on:-translate-y-0.5",
  swap: "",
  spark: cn(
    "before:absolute before:-inset-[1.5px] before:-z-2 before:rounded-[inherit] before:opacity-0 before:content-['']",
    "before:bg-[conic-gradient(from_var(--lui-fx-angle,0deg),transparent_0_70%,var(--lui-fx-a)_82%,var(--lui-fx-b)_92%,transparent_100%)]",
    "before:transition-opacity before:duration-[var(--dur)]",
    "after:absolute after:inset-[1.5px] after:-z-1 after:rounded-[inherit] after:bg-surface after:content-['']",
    "fx-on:border-transparent fx-on:text-[var(--lui-fx-a)] fx-on:before:animate-fx-spin fx-on:before:opacity-100"
  ),
  circle: "ps-1.5 fx-on:border-transparent fx-on:text-white",
  shine: cn(
    "after:absolute after:inset-0 after:z-0 after:content-['']",
    "after:bg-[linear-gradient(105deg,transparent_30%,rgb(255_255_255/.55)_50%,transparent_70%)]",
    "after:[transform:translateX(-110%)] fx-on:after:animate-fx-sheen"
  ),
  flip: "overflow-visible border-0 bg-transparent p-0 perspective-[600px]",
  expand: cn(
    "w-[var(--lui-fx-h)] gap-0 p-0 transition-[width,box-shadow] duration-[var(--dur-slow)] ease-[var(--ease-out)]",
    "fx-on:w-[calc(var(--lui-fx-h)+7ch)] fx-on:pe-4"
  ),
  badge: "pe-1.5 fx-on:border-transparent fx-on:text-white",
  warp: cn(
    "fx-on:border-[var(--lui-fx-a)]",
    "fx-on:shadow-[0_0_0_4px_color-mix(in_oklab,var(--lui-fx-a)_16%,transparent),0_0_26px_color-mix(in_oklab,var(--lui-fx-b)_30%,transparent)]"
  ),
  ripple: "",
  glow: "fx-on:shadow-[0_0_0_4px_var(--surface),0_0_0_7px_color-mix(in_oklab,var(--lui-fx-a)_45%,transparent)]",
  slide: "border-[var(--lui-fx-a)] text-[var(--lui-fx-a)] fx-on:text-accent-fg",
  press: cn(
    "overflow-visible rounded-lg",
    "shadow-[0_5px_0_color-mix(in_oklab,var(--lui-fx-a)_62%,var(--text))] fx-on:-translate-y-px fx-on:shadow-[0_6px_0_color-mix(in_oklab,var(--lui-fx-a)_62%,var(--text))]",
    "active:translate-y-[5px] active:shadow-[0_0_0_color-mix(in_oklab,var(--lui-fx-a)_62%,var(--text))] focus-visible:shadow-[0_6px_0_color-mix(in_oklab,var(--lui-fx-a)_62%,var(--text)),var(--ring)]"
  ),
  float: "overflow-visible animate-fx-float fx-on:[animation-play-state:paused]",
  border: cn(
    "fx-on:text-[var(--lui-fx-a)] fx-on:[--lui-fx-hoek:360deg]",
    "before:pointer-events-none before:absolute before:-inset-[1.5px] before:rounded-[inherit] before:p-0.5 before:content-['']",
    "before:bg-[conic-gradient(from_0deg,var(--lui-fx-a)_var(--lui-fx-hoek,0deg),transparent_0)]",
    "before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
    "before:transition-[--lui-fx-hoek] before:duration-[.6s] before:ease-[var(--ease-out)]"
  ),
  liquid: "border-[var(--lui-fx-a)] text-[var(--lui-fx-a)] fx-on:text-accent-fg",
  dash: "border-transparent fx-on:text-[var(--lui-fx-a)]",
  burst: "overflow-visible border-[var(--lui-fx-a)] text-[var(--lui-fx-a)] fx-on:bg-[var(--lui-fx-a)] fx-on:text-accent-fg",
};

/* Streepjes van burst: elk met zijn eigen hoek en een kleine vertraging. */
const BURSTLIJN = [
  "[--lui-fx-r:-38deg]",
  "[--lui-fx-r:0deg] delay-[40ms]",
  "[--lui-fx-r:38deg] delay-[80ms]",
];

/**
 * FxButton — knop met één van negentien effecten: typemachine, raket,
 * icoonwissel, vonk, cirkel, glans, omslag, uitschuiven, badge, warp,
 * rimpel, halo, vullen, indrukken, zweven, rand, vloeistof, lopende rand en burst.
 * Allemaal CSS, behalve het typen, en allemaal ook op toetsenbordfocus. (Tailwind-versie)
 */
export const FxButton = React.forwardRef<HTMLButtonElement, FxButtonProps>(function FxButton(
  {
    effect,
    hoverLabel,
    icon,
    tone = "accent",
    size = "md",
    asChild,
    className,
    children: kinderen,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onPointerDown,
    ...rest
  },
  ref
) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  // Met asChild is het label de inhoud van het meegegeven element (bv. de tekst in <a>).
  const slot = slotChildren(asChild, kinderen);
  const children = slot.inner;
  const icoon = icon ?? STANDAARD_ICOON[effect];
  const label = typeof children === "string" ? children : "";

  /* Typemachine: bij hover wordt de tekst gewist en letter voor letter opnieuw getypt. */
  const [getypt, setGetypt] = React.useState<string | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearInterval(timer.current), []);

  const startTypen = () => {
    if (effect !== "typewriter") return;
    const doel = hoverLabel ?? label;
    window.clearInterval(timer.current);
    let n = 0;
    setGetypt("");
    timer.current = window.setInterval(() => {
      n += 1;
      setGetypt(doel.slice(0, n));
      if (n >= doel.length) window.clearInterval(timer.current);
    }, 70);
  };
  const stopTypen = () => {
    if (effect !== "typewriter") return;
    window.clearInterval(timer.current);
    setGetypt(null);
  };

  /* Rimpel: elke klik laat een kring uitdijen vanaf de plek waar je drukte. */
  const [rimpels, setRimpels] = React.useState<Array<{ id: number; x: number; y: number; d: number }>>([]);
  const rimpel = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (effect !== "ripple") return;
    const r = event.currentTarget.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2.2;
    const id = Date.now() + Math.random();
    setRimpels((v) => [...v, { id, x: event.clientX - r.left, y: event.clientY - r.top, d }]);
    // Na de animatie (0,6 s) weer weg; een timer werkt ook waar animationend niet vuurt.
    window.setTimeout(() => setRimpels((v) => v.filter((x) => x.id !== id)), 650);
  };

  const binnen = () => startTypen();
  const buiten = () => stopTypen();

  let inhoud: React.ReactNode;
  switch (effect) {
    case "typewriter":
      inhoud = (
        <span className={LABEL}>
          {getypt ?? children}
          {getypt !== null && (
            <span className="ms-0.5 inline-block h-[1.05em] w-0.5 animate-fx-caret bg-current" aria-hidden="true" />
          )}
        </span>
      );
      break;
    case "rocket":
      inhoud = (
        <>
          <span className="relative z-[1] inline-grid [transform:rotate(-45deg)] fx-on:animate-fx-launch" aria-hidden="true">
            {icoon && <Icon name={icoon} size={15} />}
          </span>
          <span className={LABEL}>{children}</span>
        </>
      );
      break;
    case "swap":
      inhoud = (
        <>
          <span className={cn(LABEL, SCHUIF, "fx-on:translate-x-[140%] fx-on:opacity-0")}>{children}</span>
          <span
            className={cn("absolute inset-0 z-[1] grid -translate-x-[120%] place-items-center opacity-0", SCHUIF, "fx-on:translate-x-0 fx-on:opacity-100")}
            aria-hidden="true"
          >
            {icoon && <Icon name={icoon} size={17} />}
          </span>
        </>
      );
      break;
    case "circle":
      inhoud = (
        <>
          <span className={cn(BOL, "fx-on:before:[inset:-8px_-400px_-8px_-8px]")} aria-hidden="true">
            {icoon && <Icon name={icoon} size={15} />}
          </span>
          <span className={cn(LABEL, "pe-1.5")}>{children}</span>
        </>
      );
      break;
    case "flip": {
      const vlak = "[grid-area:1/1] grid h-[var(--lui-fx-h)] place-items-center rounded-full px-[22px] backface-hidden";
      inhoud = (
        <span className="relative grid transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out)] transform-3d fx-on:rotate-x-180">
          <span className={cn(vlak, "border-[1.5px] border-border-strong bg-surface text-text")}>{children}</span>
          <span className={cn(vlak, VERLOOP, "rotate-x-180 text-white")} aria-hidden="true">
            {hoverLabel ?? children}
          </span>
        </span>
      );
      break;
    }
    case "expand":
      inhoud = (
        <>
          <span className="grid w-[var(--lui-fx-h)] flex-none place-items-center" aria-hidden="true">
            {icoon && <Icon name={icoon} size={16} />}
          </span>
          <span
            className={cn(
              "max-w-0 overflow-hidden opacity-0 transition-[max-width,opacity] duration-[var(--dur-slow)] ease-[var(--ease-out)]",
              "fx-on:max-w-[12ch] fx-on:opacity-100"
            )}
          >
            {hoverLabel ?? children}
          </span>
        </>
      );
      break;
    case "badge":
      inhoud = (
        <>
          {/* De badge staat na de tekst; z-2 houdt de tekst boven zijn vulling. */}
          <span className={cn(LABEL, "z-[2]")}>{children}</span>
          <span
            className={cn(
              BOL,
              "fx-on:before:[inset:-8px_-8px_-8px_-400px]",
              "[&_svg]:-rotate-45 [&_svg]:transition-transform [&_svg]:duration-[var(--dur)] [&_svg]:ease-[var(--ease-out)] fx-on:[&_svg]:rotate-0"
            )}
            aria-hidden="true"
          >
            {icoon && <Icon name={icoon} size={13} />}
          </span>
        </>
      );
      break;
    case "warp":
      inhoud = (
        <span className={cn(LABEL, "fx-on:animate-fx-warp")} data-text={label}>
          {children}
        </span>
      );
      break;
    case "ripple":
    case "glow":
    case "slide":
    case "press":
    case "float":
    case "border":
    case "liquid":
    case "dash":
    case "burst": {
      const icoonKlas = cn(
        ICOON,
        (effect === "dash" || effect === "burst") && "fx-on:animate-fx-beat-een",
        effect === "ripple" && "fx-on:scale-[1.12]",
        effect === "glow" && "fx-on:translate-x-0.5 fx-on:-translate-y-0.5 fx-on:-rotate-[8deg]",
        effect === "float" && "fx-on:animate-fx-beat",
        (effect === "slide" || effect === "border") && "fx-on:translate-x-1"
      );
      inhoud = (
        <>
          {effect === "liquid" && (
            <span
              className="pointer-events-none absolute inset-0 z-0 translate-y-[105%] overflow-hidden rounded-[inherit] transition-transform duration-[.6s] ease-[var(--ease-out)] fx-on:translate-y-0"
              aria-hidden="true"
            >
              <span className="absolute left-1/2 top-[-8px] -ml-[170px] size-[340px] animate-fx-draai rounded-[42%] bg-[var(--lui-fx-a)]" />
            </span>
          )}
          {effect === "dash" && (
            <svg
              className="pointer-events-none absolute -inset-[1.5px] h-[calc(100%+3px)] w-[calc(100%+3px)] overflow-visible [&_rect]:fill-none [&_rect]:stroke-border-strong [&_rect]:[stroke-dasharray:7_5] [&_rect]:[stroke-width:2] [&_rect]:transition-[stroke] fx-on:[&_rect]:stroke-[var(--lui-fx-a)] fx-on:[&_rect]:animate-fx-mars"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="100%" height="100%" rx="999" style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)" }} />
            </svg>
          )}
          {effect === "burst" &&
            (["l", "r"] as const).map((k) => (
              <span
                key={k}
                className={cn("pointer-events-none absolute top-1/2 h-0 w-3", k === "l" ? "right-[calc(100%+4px)] -scale-x-100" : "left-[calc(100%+4px)]")}
                data-kant={k}
                aria-hidden="true"
              >
                {BURSTLIJN.map((hoek, i) => (
                  <i
                    key={i}
                    className={cn(
                      "absolute left-0 top-[-1px] h-0.5 w-3 origin-left rounded-[2px] bg-[var(--lui-fx-a)] opacity-0",
                      "[transform:rotate(var(--lui-fx-r))_scaleX(0)] transition-[transform,opacity] duration-[.35s] ease-[var(--ease-pop)]",
                      "fx-on:opacity-100 fx-on:[transform:rotate(var(--lui-fx-r))_scaleX(1)]",
                      hoek
                    )}
                  />
                ))}
              </span>
            ))}
          {effect === "slide" && (
            <span
              className="absolute inset-0 z-0 origin-left scale-x-0 bg-[var(--lui-fx-a)] transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out)] fx-on:scale-x-100"
              aria-hidden="true"
            />
          )}
          {effect === "ripple" &&
            rimpels.map((r) => (
              <span
                key={r.id}
                className="pointer-events-none absolute z-0 scale-0 animate-fx-ripple rounded-full bg-[color-mix(in_oklab,var(--accent-fg)_32%,transparent)]"
                aria-hidden="true"
                style={{ left: r.x - r.d / 2, top: r.y - r.d / 2, width: r.d, height: r.d }}
              />
            ))}
          {icoon && effect !== "slide" && effect !== "border" && (
            <span className={icoonKlas} aria-hidden="true">
              <Icon name={icoon} size={16} />
            </span>
          )}
          <span className={LABEL}>{children}</span>
          {icoon && (effect === "slide" || effect === "border") && (
            <span className={icoonKlas} aria-hidden="true">
              <Icon name={icoon} size={16} />
            </span>
          )}
        </>
      );
      break;
    }
    default:
      inhoud = <span className={LABEL}>{children}</span>;
  }

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      data-slot="fx-button"
      data-effect={effect}
      className={cn(
        BASIS,
        MAAT[size],
        GEVULD.includes(effect) ? GEVULD_KLASSEN : EFFEN.includes(effect) ? EFFEN_KLASSEN : OMLIJND_KLASSEN,
        EFFECT[effect],
        className
      )}
      data-tone={tone}
      aria-label={effect === "expand" && typeof children === "string" ? children : undefined}
      onMouseEnter={(event: React.MouseEvent<HTMLButtonElement>) => {
        binnen();
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event: React.MouseEvent<HTMLButtonElement>) => {
        buiten();
        onMouseLeave?.(event);
      }}
      onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
        binnen();
        onFocus?.(event);
      }}
      onBlur={(event: React.FocusEvent<HTMLButtonElement>) => {
        buiten();
        onBlur?.(event);
      }}
      onPointerDown={(event: React.PointerEvent<HTMLButtonElement>) => {
        rimpel(event);
        onPointerDown?.(event);
      }}
      {...rest}
    >
      {slot.wrap(inhoud)}
    </Comp>
  );
});
