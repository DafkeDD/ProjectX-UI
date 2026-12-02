import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_PAGETR: Record<string, string> = {
  "blur": "[animation:lui-pagetr-blur_480ms_var(--ease-out)_both] motion-reduce:[animation:lui-pagetr-fade_160ms_var(--ease)_both]",
  "fade": "[animation:lui-pagetr-fade_320ms_var(--ease)_both]",
  "rise": "[animation:lui-pagetr-rise_420ms_var(--ease-out)_both] motion-reduce:[animation:lui-pagetr-fade_160ms_var(--ease)_both]",
};

export interface PageTransitionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Verandert deze sleutel, dan komt de inhoud opnieuw binnen (vervagen + infaden). */
  pageKey: string | number;
  /** Soort overgang. */
  effect?: "blur" | "fade" | "rise";
}

/**
 * PageTransition — laat nieuwe inhoud binnenkomen met een korte vervaging, zoals
 * bij het wisselen van pagina in een dashboard. Puur CSS, geen extra packages.
 */
export const PageTransition = React.forwardRef<HTMLDivElement, PageTransitionProps>(function PageTransition(
  { pageKey, effect = "blur", className, ...rest },
  ref
) {
  return <div key={pageKey} ref={ref} data-page={pageKey} className={cn("min-w-0", `${KLASSEN_PAGETR[String(effect)] ?? ""}`, className)} {...rest} />;
});
