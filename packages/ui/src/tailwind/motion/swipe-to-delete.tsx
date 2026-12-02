"use client";
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";
import type { IconName } from "../../icons/icon";

type ZonderBotsingen<E> = Omit<
  React.HTMLAttributes<E>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd" | "onAnimationIteration"
>;

export interface SwipeToDeleteProps extends ZonderBotsingen<HTMLDivElement> {
  /** Uitgevoerd zodra de rij ver genoeg geveegd is. */
  onDelete: () => void;
  /** Hoeveel pixels er geveegd moet worden voordat het telt. */
  threshold?: number;
  /** Naar rechts vegen in plaats van naar links. */
  direction?: "left" | "right";
  /** Tekst en icoon op het rode vlak achter de rij. */
  label?: React.ReactNode;
  icon?: IconName;
  /** Vegen uitzetten, bv. voor een rij die niet weg mag. */
  disabled?: boolean;
  /** Knop achter de rij in plaats van meteen verwijderen bij loslaten. */
  confirm?: boolean;
}

/**
 * SwipeToDelete — rij die je opzij veegt om hem te verwijderen. Onder de
 * drempel veert hij terug; erboven glijdt hij helemaal weg.
 */
export const SwipeToDelete = React.forwardRef<HTMLDivElement, SwipeToDeleteProps>(
  function SwipeToDelete(
    {
      onDelete,
      threshold = 96,
      direction = "left",
      label = "Verwijderen",
      icon = "trash",
      disabled,
      confirm,
      className,
      children,
      ...rest
    },
    ref
  ) {
    const rustig = useReducedMotion();
    const [weg, setWeg] = React.useState(false);
    const x = useMotionValue(0);

    const naarLinks = direction === "left";
    const grens = naarLinks ? [-threshold, 0] : [0, threshold];
    /* Het rode vlak wordt sterker naarmate je verder veegt. */
    const dekking = useTransform(x, naarLinks ? [-threshold, 0] : [0, threshold], naarLinks ? [1, 0.25] : [0.25, 1]);

    const verwijder = () => {
      setWeg(true);
      /* Even wachten tot de uitglij-animatie klaar is. */
      window.setTimeout(onDelete, rustig ? 0 : 220);
    };

    return (
      <AnimatePresence>
        {!weg && (
          <motion.div
            ref={ref}
            className={cn("relative overflow-hidden rounded-sm", className)}
            exit={rustig ? { opacity: 0 } : { height: 0, opacity: 0, marginBottom: 0 }}
            transition={{ duration: 0.22 }}
            {...rest}
          >
            <motion.div
              className="absolute inset-0 flex items-center py-0 px-[16px] bg-red text-[color:#fff] text-sm font-semibold data-[side=left]:justify-end data-[side=right]:justify-start"
              data-side={direction}
              style={{ opacity: disabled ? 0 : dekking }}
            >
              {confirm ? (
                <button type="button" className="inline-flex items-center gap-[7px] py-[6px] px-[12px] border-0 rounded-xs bg-[color:rgba(255,_255,_255,_.18)] text-[color:#fff] font-semibold cursor-pointer hover:bg-[color:rgba(255,_255,_255,_.3)] focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]" onClick={verwijder}>
                  <Icon name={icon} size={16} />
                  {label}
                </button>
              ) : (
                <span className="inline-flex items-center gap-[7px]">
                  <Icon name={icon} size={16} />
                  {label}
                </span>
              )}
            </motion.div>

            <motion.div
              className="relative bg-surface [touch-action:pan-y] cursor-grab active:cursor-grabbing"
              style={{ x }}
              drag={disabled ? false : "x"}
              dragConstraints={{ left: naarLinks ? -threshold * 1.6 : 0, right: naarLinks ? 0 : threshold * 1.6 }}
              dragElastic={0.12}
              onDragEnd={(_, info) => {
                const ver = naarLinks ? info.offset.x < -threshold : info.offset.x > threshold;
                if (!ver) {
                  x.set(0);
                  return;
                }
                if (confirm) x.set(naarLinks ? -threshold : threshold);
                else verwijder();
              }}
            >
              {children}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);
