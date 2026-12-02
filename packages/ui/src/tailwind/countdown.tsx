"use client";
import * as React from "react";
import { cn } from "./tw";
import { useMounted } from "../lib/hooks";

export interface CountdownProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Moment waarnaar afgeteld wordt. */
  to: Date | string | number;
  /** Toont dagen zolang er meer dan 24 uur over is. */
  showDays?: boolean;
  /** Alleen de cijfers, gescheiden door dubbele punten. */
  compact?: boolean;
  /** Wordt één keer aangeroepen zodra de teller op nul staat. */
  onComplete?: () => void;
  labels?: { days: string; hours: string; minutes: string; seconds: string };
  /**
   * `plain` toont kale cijfers, `cards` zet elk deel in een tegel met een
   * klapanimatie. In beide varianten rolt elk gewijzigd cijfer binnen.
   */
  variant?: "plain" | "cards";
}

const STANDAARD = { days: "dagen", hours: "uur", minutes: "min", seconds: "sec" };

function resterend(doel: number) {
  const verschil = Math.max(doel - Date.now(), 0);
  return {
    d: Math.floor(verschil / 86400000),
    u: Math.floor((verschil / 3600000) % 24),
    m: Math.floor((verschil / 60000) % 60),
    s: Math.floor((verschil / 1000) % 60),
    klaar: verschil === 0,
  };
}

/** Countdown — telt af naar een moment en stopt vanzelf op nul. */
export const Countdown = React.forwardRef<HTMLDivElement, CountdownProps>(function Countdown(
  { to, showDays = true, compact, onComplete, labels = STANDAARD, variant = "plain", className, ...rest },
  ref
) {
  const doel = React.useMemo(() => new Date(to).getTime(), [to]);
  // De server weet niet hoe laat het in de browser is. Tot de eerste render in
  // de browser voorbij is tonen we streepjes; anders verschilt de HTML van de
  // server van die van de client en klaagt React over hydratie.
  const gemonteerd = useMounted();
  const [tijd, setTijd] = React.useState(() => resterend(doel));
  const gemeld = React.useRef(false);

  React.useEffect(() => {
    gemeld.current = false;
    setTijd(resterend(doel));
    const timer = window.setInterval(() => {
      const volgende = resterend(doel);
      setTijd(volgende);
      if (volgende.klaar && !gemeld.current) {
        gemeld.current = true;
        onComplete?.();
        window.clearInterval(timer);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [doel, onComplete]);

  const delen = [
    ...(showDays && (!gemonteerd || tijd.d > 0) ? [{ waarde: tijd.d, label: labels.days }] : []),
    { waarde: tijd.u, label: labels.hours },
    { waarde: tijd.m, label: labels.minutes },
    { waarde: tijd.s, label: labels.seconds },
  ];

  return (
    <div
      ref={ref}
      role="timer"
      data-done={gemonteerd && tijd.klaar ? "" : undefined}
      data-variant={variant}
      className={cn("ui-countdown inline-flex items-end gap-[12px] data-[variant=cards]:gap-[10px]", compact && "ui-countdown-compact gap-[3px] items-center", className)}
      {...rest}
    >
      {delen.map((deel, index) => (
        <React.Fragment key={deel.label}>
          {compact && index > 0 && <span className="font-mono text-[20px] text-text-3 [.ui-countdown-compact_&]:[animation:lui-countdown-blink_1s_steps(1)_infinite] [.ui-countdown[data-done]_&]:[animation:none]">:</span>}
          <span className="inline-flex flex-col items-center gap-[4px] [.ui-countdown[data-done]_&]:[animation:lui-pop_.5s_var(--ease-pop)_both]">
            <span className="font-mono text-[26px] font-bold leading-[1] text-text tabular-nums [.ui-countdown-compact_&]:text-[20px] [.ui-countdown[data-done]_&]:text-text-3 inline-flex overflow-hidden py-[2px] [.ui-countdown[data-variant='cards']_&]:relative [.ui-countdown[data-variant='cards']_&]:py-[10px] [.ui-countdown[data-variant='cards']_&]:px-[10px] [.ui-countdown[data-variant='cards']_&]:min-w-[2.6ch] [.ui-countdown[data-variant='cards']_&]:justify-center [.ui-countdown[data-variant='cards']_&]:rounded-md [.ui-countdown[data-variant='cards']_&]:bg-surface-2 [.ui-countdown[data-variant='cards']_&]:border [.ui-countdown[data-variant='cards']_&]:border-solid [.ui-countdown[data-variant='cards']_&]:border-border [.ui-countdown[data-variant='cards']_&]:shadow-[var(--sh-sm),_inset_0_-1px_0_rgb(0_0_0_/_.04)] [.ui-countdown[data-variant='cards']_&]:text-[30px] [.ui-countdown[data-variant='cards']_&]:[perspective:300px] [.ui-countdown[data-variant='cards']_&]:after:content-[''] [.ui-countdown[data-variant='cards']_&]:after:absolute [.ui-countdown[data-variant='cards']_&]:after:left-0 [.ui-countdown[data-variant='cards']_&]:after:right-0 [.ui-countdown[data-variant='cards']_&]:after:top-[50%] [.ui-countdown[data-variant='cards']_&]:after:h-[1px] [.ui-countdown[data-variant='cards']_&]:after:bg-[color:color-mix(in_srgb,_var(--border)_80%,_transparent)] [.ui-countdown[data-variant='cards'].ui-countdown-compact_&]:text-[22px] [.ui-countdown[data-variant='cards'].ui-countdown-compact_&]:py-[7px] [.ui-countdown[data-variant='cards'].ui-countdown-compact_&]:px-[8px]">
              {(gemonteerd ? String(deel.waarde).padStart(2, "0") : "--").split("").map((teken, positie, alle) => (
                // De key verandert mee met het cijfer, zodat alleen gewijzigde
                // cijfers opnieuw monteren en hun animatie afspelen.
                <span key={`${alle.length - positie}-${teken}`} className="inline-block [animation:lui-countdown-roll_.42s_var(--ease-pop)_both] [.ui-countdown[data-variant='cards']_&]:[transform-origin:50%_55%] [.ui-countdown[data-variant='cards']_&]:[backface-visibility:hidden] [.ui-countdown[data-variant='cards']_&]:[animation:lui-countdown-flip_.5s_var(--ease-out)_both]">
                  {teken}
                </span>
              ))}
            </span>
            {!compact && <span className="text-[10.5px] font-[650] tracking-[.06em] uppercase text-text-3">{deel.label}</span>}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
});
