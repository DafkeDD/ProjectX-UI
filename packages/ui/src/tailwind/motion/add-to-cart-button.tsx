"use client";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../tw";
import { Icon } from "../../icons/icon";
import { useControllableState } from "../../lib/hooks";
import { useAction } from "../../motion/use-action";

export interface AddToCartButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  children?: React.ReactNode;
  /** Aantal in het mandje; laat weg voor een eigen telling. */
  count?: number;
  defaultCount?: number;
  onCountChange?: (count: number) => void;
  /** Regel onder de knop; `{count}` wordt vervangen. Zet op null om ze weg te laten. */
  hint?: string | null;
  /** Legt het artikel echt in het mandje; `false` of een fout laat de telling ongemoeid. */
  onAdd?: () => boolean | void | Promise<boolean | void>;
  block?: boolean;
}

/**
 * AddToCartButton — de knop trekt zich samen tot een mandje, het artikel valt
 * erin en de teller springt een omhoog. Daarna klapt ze weer open.
 */
export const AddToCartButton = React.forwardRef<HTMLButtonElement, AddToCartButtonProps>(
  function AddToCartButton(
    {
      children = "In het mandje",
      count,
      defaultCount = 0,
      onCountChange,
      hint = "{count} in je mandje",
      onAdd,
      block,
      className,
      disabled,
      ...rest
    },
    ref
  ) {
    const traag = useReducedMotion();
    const [aantal, setAantal] = useControllableState<number>({
      value: count,
      defaultValue: defaultCount,
      onChange: onCountChange,
    });

    const { stage, run } = useAction({
      onAction: onAdd,
      duration: 900,
      resetAfter: 220,
      onDone: () => setAantal((vorig) => vorig + 1),
    });
    const bezig = stage === "busy";

    return (
      <span className={cn("inline-grid [justify-items:center] gap-[8px]", block && "w-full")}>
        <motion.button
          ref={ref}
          type="button"
          layout
          data-state={stage}
          className={cn("relative inline-flex items-center justify-center gap-[8px] h-[calc(40px_*_var(--density))] py-0 px-[18px] border border-solid border-transparent rounded-full font-[650] whitespace-nowrap cursor-pointer overflow-hidden [transition:background_var(--dur-fast)_var(--ease),_color_var(--dur-fast)_var(--ease),_border-color_var(--dur-fast)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-default bg-text text-surface tracking-[.06em] uppercase text-[13px] [&:hover:not(:disabled)]:bg-[color:color-mix(in_srgb,_var(--text)_88%,_var(--accent))] data-[state=busy]:p-0 data-[state=busy]:w-[calc(56px_*_var(--density))]", block && !bezig && "w-full", className)}
          disabled={disabled || bezig}
          onClick={() => void run()}
          transition={traag ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
          {...(rest as React.ComponentProps<typeof motion.button>)}
        >
          <motion.span layout="position" className="inline-flex">
            <Icon name="cart" size={18} />
          </motion.span>
          <AnimatePresence initial={false}>
            {!bezig && (
              <motion.span
                key="label"
                className="inline-flex"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: traag ? 0 : 0.15 }}
              >
                {children}
              </motion.span>
            )}
          </AnimatePresence>

          {/* het artikel valt in het mandje */}
          <AnimatePresence>
            {bezig && !traag && (
              <motion.span
                key="item"
                className="absolute left-[50%] top-0 w-[13px] h-[13px] ml-[-6px] rounded-[3px] bg-amber pointer-events-none"
                initial={{ y: -34, opacity: 0, scale: 0.7, rotate: -12 }}
                animate={{ y: [-34, -6, 2], opacity: [0, 1, 1], scale: [0.7, 1, 0.5], rotate: [-12, 0, 6] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: "easeIn", times: [0, 0.6, 1] }}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>
        </motion.button>

        {hint !== null && (
          <span className="text-sm text-text-3 inline-flex gap-[5px] [&_strong]:text-text [&_strong]:tabular-nums" aria-live="polite">
            <motion.strong
              key={aantal}
              initial={{ y: traag ? 0 : -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: traag ? 0 : 0.25 }}
            >
              {aantal}
            </motion.strong>
            {hint.replace("{count}", "").trim()}
          </span>
        )}
      </span>
    );
  }
);
