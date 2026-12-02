import * as React from "react";
import { cn } from "../lib/cn";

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
  return <div key={pageKey} ref={ref} data-page={pageKey} className={cn("lui-pagetr", `lui-pagetr-${effect}`, className)} {...rest} />;
});
