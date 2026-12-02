"use client";
import * as React from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion, type PanInfo } from "motion/react";
import { cn } from "../tw";
import { Portal } from "../../lib/portal";
import { Button } from "../button";
import { Icon } from "../../icons/icon";
import { useDrawerContext } from "../drawer";
import { useEscapeKey, useFocusTrap, useLockScroll } from "../../lib/hooks";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_DRAWER: Record<string, string> = {
  "close": "absolute top-[14px] right-[14px] z-[1]",
  "right": "top-0 right-0 bottom-0 w-[min(420px,_92vw)] border-l border-solid border-l-border [animation:lui-drawer-right_.28s_var(--ease)_both] data-[state=closed]:[animation:lui-drawer-right-out_.24s_var(--ease)_both]",
  "left": "top-0 left-0 bottom-0 w-[min(420px,_92vw)] border-r border-solid border-r-border [animation:lui-drawer-left_.28s_var(--ease)_both] data-[state=closed]:[animation:lui-drawer-left-out_.24s_var(--ease)_both]",
  "top": "top-0 left-0 right-0 h-[min(380px,_80vh)] border-b border-solid border-b-border [animation:lui-drawer-top_.28s_var(--ease)_both] data-[state=closed]:[animation:lui-drawer-top-out_.24s_var(--ease)_both]",
  "bottom": "bottom-0 left-0 right-0 h-[min(380px,_80vh)] border-t border-solid border-t-border rounded-[var(--r-xl)_var(--r-xl)_0_0] [animation:lui-drawer-bottom_.28s_var(--ease)_both] data-[state=closed]:[animation:lui-drawer-bottom-out_.24s_var(--ease)_both]",
  "header": "p-[22px_22px_14px] pr-[52px] flex flex-col gap-[5px] border-b border-solid border-b-border",
  "title": "text-xl font-[650] tracking-[-0.02em] text-text",
  "description": "text-[13.5px] text-text-3 leading-[1.5]",
  "body": "py-[20px] px-[22px] overflow-y-auto flex-1 min-h-0",
  "footer": "flex gap-[10px] justify-end py-[16px] px-[22px] border-t border-solid border-t-border flex-none",
};

/** De DOM-drag- en animatiehandlers botsen met die van motion; die laten we weg. */
type ZonderBotsingen = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface MotionDrawerContentProps extends ZonderBotsingen {
  side?: "left" | "right" | "top" | "bottom";
  /** Breedte (links/rechts) of hoogte (boven/onder). */
  size?: number | string;
  hideClose?: boolean;
  /** Wegvegen om te sluiten (standaard aan). */
  swipeToClose?: boolean;
  /** Hoeveel procent van het paneel je moet wegslepen om te sluiten. */
  swipeThreshold?: number;
  /** Greepje bovenaan, zoals bij een sheet van onderaf. */
  handle?: boolean;
}

/** Richting waarin het paneel dichtgaat, per zijde. */
const AXIS = {
  left: { axis: "x", sign: -1 },
  right: { axis: "x", sign: 1 },
  top: { axis: "y", sign: -1 },
  bottom: { axis: "y", sign: 1 },
} as const;

const SPRING = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 } as const;

/**
 * MotionDrawerContent — zelfde paneel als DrawerContent, maar met veerbeweging,
 * een echte uitgaande animatie en wegvegen om te sluiten.
 *
 * Gebruik het binnen een gewone <Drawer>; header, body en footer blijven hetzelfde.
 */
export const MotionDrawerContent = React.forwardRef<HTMLDivElement, MotionDrawerContentProps>(
  function MotionDrawerContent(
    {
      side = "right",
      size,
      hideClose,
      swipeToClose = true,
      swipeThreshold = 0.35,
      handle,
      className,
      children,
      style,
      ...rest
    },
    ref
  ) {
    const { open, setOpen, titleId } = useDrawerContext("MotionDrawerContent");
    const panelRef = React.useRef<HTMLDivElement>(null);
    const dragControls = useDragControls();
    const reduced = useReducedMotion();

    useEscapeKey(() => setOpen(false), open);
    useLockScroll(open);
    useFocusTrap(panelRef, open);

    const { axis, sign } = AXIS[side];
    const horizontal = axis === "x";
    const hidden = horizontal ? { x: `${sign * 100}%` } : { y: `${sign * 100}%` };

    const onDragEnd = (_event: unknown, info: PanInfo) => {
      const panel = panelRef.current;
      if (!panel) return;
      const afstand = horizontal ? info.offset.x : info.offset.y;
      const snelheid = horizontal ? info.velocity.x : info.velocity.y;
      const lengte = horizontal ? panel.offsetWidth : panel.offsetHeight;
      const ver = afstand * sign > lengte * swipeThreshold;
      const snel = snelheid * sign > 420;
      if (ver || snel) setOpen(false);
    };

    return (
      <AnimatePresence>
        {open && (
          <Portal>
            <motion.div
              className="fixed inset-0 z-[var(--z-overlay)] place-items-center bg-overlay [animation:lui-overlay-in_.15s_var(--ease)_both] max-[560px]:p-[14px] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms] block p-0 data-[state=closed]:[animation:lui-overlay-out_.2s_var(--ease)_both]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <motion.div
                ref={(node: HTMLDivElement | null) => {
                  panelRef.current = node;
                  if (typeof ref === "function") ref(node as HTMLDivElement);
                  else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
                }}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className={cn("fixed bg-surface shadow-xl flex flex-col overflow-hidden z-[1] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms]", `${KLASSEN_DRAWER[String(side)] ?? ""}`, "[animation:none]!", className)}
                style={{ ...(size ? { [horizontal ? "width" : "height"]: size } : {}), ...style }}
                initial={reduced ? { opacity: 0 } : hidden}
                animate={reduced ? { opacity: 1 } : { x: 0, y: 0 }}
                exit={reduced ? { opacity: 0 } : hidden}
                transition={reduced ? { duration: 0 } : SPRING}
                drag={swipeToClose && !reduced ? axis : false}
                dragControls={dragControls}
                dragListener={!handle}
                dragElastic={{ top: 0, bottom: 0, left: 0, right: 0, [side]: 0.6 }}
                dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                dragMomentum={false}
                onDragEnd={onDragEnd}
                {...(rest as React.ComponentProps<typeof motion.div>)}
              >
                {handle && (
                  <div
                    className={cn("grid place-items-center p-[10px_0_4px] cursor-grab [touch-action:none] flex-none active:cursor-grabbing [&>span]:block [&>span]:w-[42px] [&>span]:h-[4px] [&>span]:rounded-full [&>span]:bg-border-strong", horizontal && "p-[4px_10px_4px_4px] [&>span]:w-[4px] [&>span]:h-[42px]")}
                    onPointerDown={(event) => dragControls.start(event)}
                  >
                    <span />
                  </div>
                )}
                {!hideClose && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-[14px] right-[14px] z-[1]"
                    aria-label="Sluiten"
                    icon={<Icon name="x" size={16} />}
                    onClick={() => setOpen(false)}
                  />
                )}
                {children}
              </motion.div>
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    );
  }
);
