"use client";
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";

type ZonderBotsingen<E> = Omit<
  React.HTMLAttributes<E>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onSelect" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface StackNotification {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "accent" | "green" | "amber" | "red" | "blue" | "violet";
  time?: React.ReactNode;
}

export interface NotificationStackProps extends ZonderBotsingen<HTMLDivElement> {
  items: StackNotification[];
  /** Hoeveel kaarten er achter de bovenste doorschemeren. */
  depth?: number;
  /** Een kaart is weggeschoven, weggeklikt of gewist. */
  onDismiss?: (item: StackNotification) => void;
  onSelect?: (item: StackNotification) => void;
  /** Bolletjes onder de stapel. */
  dots?: boolean;
  /** Telling rechtsboven, bv. "+3". */
  showCount?: boolean;
  /** Tekst onder de stapel, bv. "4 meldingen". `true` gebruikt de standaardtekst. */
  summary?: boolean | ((count: number) => React.ReactNode);
  /** Alle kaarten onder elkaar in plaats van op een stapel. */
  expanded?: boolean;
  /** Label van de knop die verschijnt als je een rij in de lijst opzij trekt. */
  clearLabel?: React.ReactNode;
  /** `glass` = doorschijnende kaarten voor op een donkere of kleurrijke achtergrond. */
  variant?: "default" | "glass";
  /** Waar een nieuwe melding vandaan komt. */
  enterFrom?: "left" | "top";
  emptyLabel?: React.ReactNode;
  /** Hoeveel pixels er geveegd moet worden om weg te leggen. */
  threshold?: number;
}

const OFFSET = 10;
const KRIMP = 0.045;
const VEER = { type: "spring", stiffness: 380, damping: 34 } as const;

/**
 * NotificationStack — meldingen op een stapel, met de nieuwste bovenop en de
 * rest eronder vandaan piepend. Veeg of klik de bovenste weg en de volgende
 * schuift naar voren. Uitgeklapt worden het rijen die je opzij trekt om te wissen.
 */
export const NotificationStack = React.forwardRef<HTMLDivElement, NotificationStackProps>(
  function NotificationStack(
    {
      items,
      depth = 3,
      onDismiss,
      onSelect,
      dots = true,
      showCount = true,
      summary = false,
      expanded,
      clearLabel = "Wissen",
      variant = "default",
      enterFrom = "left",
      emptyLabel = "Geen meldingen",
      threshold = 90,
      className,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const zichtbaar = expanded ? items : items.slice(0, depth);
    const rest_aantal = items.length - 1;
    // In de lijst staat hooguit één rij open, zoals in iOS.
    const [open, setOpen] = React.useState<string | null>(null);

    React.useEffect(() => {
      if (!expanded) setOpen(null);
    }, [expanded]);

    const samenvatting =
      summary === false
        ? null
        : typeof summary === "function"
          ? summary(items.length)
          : `${items.length} ${items.length === 1 ? "melding" : "meldingen"}`;

    if (items.length === 0) {
      return (
        <div ref={ref} className={cn("ui-notistack [--lui-ns-card:var(--surface)] [--lui-ns-border:var(--border)] [--lui-ns-title:var(--text)] [--lui-ns-sub:var(--text-3)] [--lui-ns-shadow:var(--sh-md)] relative w-full max-w-[380px] data-[variant=glass]:[--lui-ns-card:rgb(255_255_255_/_.1)] data-[variant=glass]:[--lui-ns-border:rgb(255_255_255_/_.14)] data-[variant=glass]:[--lui-ns-title:#fff] data-[variant=glass]:[--lui-ns-sub:rgb(255_255_255_/_.62)] data-[variant=glass]:[--lui-ns-shadow:0_10px_30px_-12px_rgb(0_0_0_/_.55)]", className)} data-variant={variant} {...rest}>
          <p className="m-0 p-[26px] text-center border border-dashed border-border-strong rounded-md text-sm text-[color:var(--lui-ns-sub)] [.ui-notistack[data-variant='glass']_&]:[border-color:rgb(255_255_255_/_.25)]">{emptyLabel}</p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn("ui-notistack [--lui-ns-card:var(--surface)] [--lui-ns-border:var(--border)] [--lui-ns-title:var(--text)] [--lui-ns-sub:var(--text-3)] [--lui-ns-shadow:var(--sh-md)] relative w-full max-w-[380px] data-[variant=glass]:[--lui-ns-card:rgb(255_255_255_/_.1)] data-[variant=glass]:[--lui-ns-border:rgb(255_255_255_/_.14)] data-[variant=glass]:[--lui-ns-title:#fff] data-[variant=glass]:[--lui-ns-sub:rgb(255_255_255_/_.62)] data-[variant=glass]:[--lui-ns-shadow:0_10px_30px_-12px_rgb(0_0_0_/_.55)]", expanded && "ui-notistack-expanded", className)}
        data-variant={variant}
        {...rest}
      >
        {showCount && rest_aantal > 0 && !expanded && (
          <span className="absolute top-[-9px] end-[-6px] z-[10] min-w-[26px] py-[2px] px-[8px] rounded-full bg-accent text-accent-fg text-[11.5px] font-bold text-center shadow-sm">+{rest_aantal}</span>
        )}

        <div className="relative grid [.ui-notistack-expanded_&]:flex [.ui-notistack-expanded_&]:flex-col [.ui-notistack-expanded_&]:gap-[8px]">
          <AnimatePresence initial={false} mode="popLayout">
            {zichtbaar.map((item, index) => (
              <motion.div
                key={item.id}
                className="ui-notistack-item [grid-area:1_/_1] [transform-origin:top_center]"
                data-behind={!expanded && index > 0 ? "" : undefined}
                style={{ zIndex: zichtbaar.length - index, pointerEvents: index === 0 || expanded ? "auto" : "none" }}
                layout={!rustig}
                initial={
                  rustig
                    ? false
                    : enterFrom === "left"
                      ? { opacity: 0, x: -70, scale: 0.94 }
                      : { opacity: 0, y: -14, scale: 0.96 }
                }
                animate={
                  expanded
                    ? { opacity: 1, x: 0, y: 0, scale: 1 }
                    : { opacity: index > 2 ? 0 : 1 - index * 0.12, x: 0, y: index * OFFSET, scale: 1 - index * KRIMP }
                }
                exit={rustig ? { opacity: 0 } : { opacity: 0, x: -120, transition: { duration: 0.22 } }}
                transition={VEER}
              >
                <Kaart
                  item={item}
                  top={index === 0}
                  expanded={Boolean(expanded)}
                  rustig={Boolean(rustig)}
                  threshold={threshold}
                  clearLabel={clearLabel}
                  open={open === item.id}
                  onOpenChange={(waarde) => setOpen(waarde ? item.id : null)}
                  onDismiss={onDismiss}
                  onSelect={onSelect}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {!expanded && (samenvatting || (dots && items.length > 1)) && (
          <div className="grid [justify-items:center] gap-[10px] mt-[34px]">
            {samenvatting && (
              <motion.span
                key={items.length}
                className="text-[12px] text-[color:var(--lui-ns-sub)]"
                initial={rustig ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {samenvatting}
              </motion.span>
            )}
            {dots && items.length > 1 && (
              <span className="flex justify-center gap-[5px]" aria-hidden="true">
                {items.slice(0, 5).map((item, index) => (
                  <span key={item.id} className="w-[5px] h-[5px] rounded-full bg-border-strong [transition:width_var(--dur)_var(--ease-pop)] data-[active]:w-[16px] data-[active]:rounded-full data-[active]:bg-accent [.ui-notistack[data-variant='glass']_&]:bg-[color:rgb(255_255_255_/_.3)] [.ui-notistack[data-variant='glass']_&]:data-[active]:bg-[color:#fff]" data-active={index === 0 ? "" : undefined} />
                ))}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

const OPEN_BREEDTE = 76;

function Kaart({
  item,
  top,
  expanded,
  rustig,
  threshold,
  clearLabel,
  open,
  onOpenChange,
  onDismiss,
  onSelect,
}: {
  item: StackNotification;
  top: boolean;
  expanded: boolean;
  rustig: boolean;
  threshold: number;
  clearLabel: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDismiss?: (item: StackNotification) => void;
  onSelect?: (item: StackNotification) => void;
}) {
  const x = useMotionValue(0);
  const knopDekking = useTransform(x, [-OPEN_BREEDTE, -16, 0], [1, 0, 0]);
  const knopSchaal = useTransform(x, [-OPEN_BREEDTE, 0], [1, 0.6]);
  const gesleept = React.useRef(false);

  // Openen of sluiten van buitenaf (andere rij geopend, lijst dichtgeklapt).
  React.useEffect(() => {
    if (!expanded && x.get() !== 0) animate(x, 0, VEER);
    else if (expanded) animate(x, open ? -OPEN_BREEDTE : 0, VEER);
  }, [open, expanded, x]);

  const kanWissen = expanded && Boolean(onDismiss);

  return (
    <div className="relative">
      {kanWissen && (
        <motion.button
          type="button"
          className="absolute top-[50%] end-0 [translate:0_-50%] h-[34px] py-0 px-[13px] border border-solid border-[color:var(--lui-ns-border)] rounded-full bg-[color:var(--lui-ns-card)] text-[color:var(--lui-ns-title)] text-[12px] font-[650] cursor-pointer shadow-[var(--lui-ns-shadow)] [.ui-notistack[data-variant='glass']_&]:[backdrop-filter:blur(16px)] [.ui-notistack[data-variant='glass']_&]:[-webkit-backdrop-filter:blur(16px)] hover:[filter:brightness(1.08)] focus-visible:outline-none focus-visible:shadow-ring"
          style={{ opacity: knopDekking, scale: knopSchaal }}
          tabIndex={open ? 0 : -1}
          onClick={() => onDismiss?.(item)}
          onFocus={() => onOpenChange(true)}
        >
          {clearLabel}
        </motion.button>
      )}
      <motion.article
        className="ui-notistack-card relative flex items-start gap-[10px] py-[12px] px-[14px] border border-solid border-[color:var(--lui-ns-border)] rounded-md bg-[color:var(--lui-ns-card)] shadow-[var(--lui-ns-shadow)] cursor-grab select-none [touch-action:pan-y] [.ui-notistack[data-variant='glass']_&]:[backdrop-filter:blur(16px)_saturate(1.3)] [.ui-notistack[data-variant='glass']_&]:[-webkit-backdrop-filter:blur(16px)_saturate(1.3)] active:cursor-grabbing focus-visible:outline-none focus-visible:shadow-ring data-[top]:shadow-lg [.ui-notistack[data-variant='glass']_&]:data-[top]:shadow-[0_14px_34px_-12px_rgb(0_0_0_/_.6)] [&>:not(.ui-notistack-x)]:[transition:opacity_.2s_var(--ease)] [.ui-notistack-item[data-behind]_&]:[&>*]:opacity-[0] [.ui-notistack[data-variant='glass']_.ui-notistack-item[data-behind]_&]:bg-[color:rgb(255_255_255_/_.07)]"
        data-tone={item.tone}
        data-top={top ? "" : undefined}
        tabIndex={kanWissen ? 0 : undefined}
        style={{ x }}
        drag={rustig ? false : expanded ? (kanWissen ? "x" : false) : top ? "x" : false}
        dragConstraints={
          expanded ? { left: -OPEN_BREEDTE - 20, right: 0 } : { left: -threshold * 2, right: threshold * 2 }
        }
        dragElastic={expanded ? 0.08 : 0.14}
        dragMomentum={false}
        onDragStart={() => {
          gesleept.current = true;
        }}
        onDragEnd={(_, info) => {
          window.setTimeout(() => (gesleept.current = false), 0);
          if (expanded) {
            const naarOpen = info.offset.x < -OPEN_BREEDTE / 2 || info.velocity.x < -300;
            onOpenChange(naarOpen);
            animate(x, naarOpen ? -OPEN_BREEDTE : 0, VEER);
            return;
          }
          if (Math.abs(info.offset.x) > threshold) onDismiss?.(item);
          else animate(x, 0, VEER);
        }}
        onKeyDown={(event) => {
          if (!kanWissen) return;
          if (event.key === "Delete" || event.key === "Backspace") onDismiss?.(item);
          if (event.key === "ArrowLeft") onOpenChange(true);
          if (event.key === "ArrowRight" || event.key === "Escape") onOpenChange(false);
        }}
        onClick={() => {
          if (gesleept.current) return;
          if (open) onOpenChange(false);
          else onSelect?.(item);
        }}
      >
        <span className="grid place-items-center flex-none w-[28px] h-[28px] rounded-full bg-surface-3 text-text-2 [.ui-notistack[data-variant='glass']_&]:rounded-[8px] [.ui-notistack[data-variant='glass']_&]:bg-[color:rgb(255_255_255_/_.92)] [.ui-notistack-card[data-tone='accent']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_15%,_transparent)] [.ui-notistack-card[data-tone='accent']_&]:text-accent [.ui-notistack-card[data-tone='green']_&]:bg-[color:color-mix(in_oklab,_var(--green)_15%,_transparent)] [.ui-notistack-card[data-tone='green']_&]:text-green [.ui-notistack-card[data-tone='amber']_&]:bg-[color:color-mix(in_oklab,_var(--amber)_17%,_transparent)] [.ui-notistack-card[data-tone='amber']_&]:text-amber [.ui-notistack-card[data-tone='red']_&]:bg-[color:color-mix(in_oklab,_var(--red)_15%,_transparent)] [.ui-notistack-card[data-tone='red']_&]:text-red [.ui-notistack-card[data-tone='blue']_&]:bg-[color:color-mix(in_oklab,_var(--blue)_15%,_transparent)] [.ui-notistack-card[data-tone='blue']_&]:text-blue [.ui-notistack-card[data-tone='violet']_&]:bg-[color:color-mix(in_oklab,_var(--violet)_15%,_transparent)] [.ui-notistack-card[data-tone='violet']_&]:text-violet [.ui-notistack[data-variant='glass']_.ui-notistack-card[data-tone]_&]:bg-[color:color-mix(in_oklab,_var(--lui-ns-tone,_#fff)_88%,_#fff)]">{item.icon ?? <Icon name="bell" size={15} />}</span>
        <span className="grid gap-[2px] flex-1 min-w-0">
          <span className="text-sm font-semibold text-[color:var(--lui-ns-title)] whitespace-nowrap overflow-hidden text-ellipsis">{item.title}</span>
          {item.description && <span className="text-[12.5px] text-[color:var(--lui-ns-sub)] whitespace-nowrap overflow-hidden text-ellipsis">{item.description}</span>}
        </span>
        {item.time && <span className="flex-none text-[11.5px] text-[color:var(--lui-ns-sub)]">{item.time}</span>}
        {onDismiss && !expanded && (
          <button
            type="button"
            className="ui-notistack-x absolute top-[-8px] left-[-8px] z-[2] grid place-items-center w-[20px] h-[20px] p-0 border border-solid border-[color:var(--lui-ns-border)] rounded-full bg-surface text-text-2 cursor-pointer shadow-sm opacity-[0] [scale:.7] [transition:opacity_var(--dur-fast),_scale_var(--dur)_var(--ease-pop)] [.ui-notistack-card:hover_&]:opacity-[1] [.ui-notistack-card:hover_&]:[scale:1] focus-visible:opacity-[1] focus-visible:[scale:1] hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
            onClick={(event) => {
              event.stopPropagation();
              onDismiss(item);
            }}
            aria-label="Melding sluiten"
          >
            <Icon name="x" size={13} />
          </button>
        )}
      </motion.article>
    </div>
  );
}
