"use client";
import * as React from "react";
import { cn } from "./tw";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_SCROLL: Record<string, string> = {
  "area": "[--lui-scroll-duim:color-mix(in_srgb,_var(--text)_22%,_transparent)] relative min-h-0 overflow-auto [scrollbar-width:thin] [scrollbar-color:transparent_transparent] [transition:scrollbar-color_var(--dur)_var(--ease)] [overscroll-behavior:contain] hover:[scrollbar-color:var(--lui-scroll-duim)_transparent] focus-within:[scrollbar-color:var(--lui-scroll-duim)_transparent] [&::-webkit-scrollbar]:w-[10px] [&::-webkit-scrollbar]:h-[10px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:[background-clip:content-box] [&::-webkit-scrollbar-thumb]:[transition:background_var(--dur)_var(--ease)] hover:[&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] hover:[&::-webkit-scrollbar-thumb]:[background-clip:content-box] focus-within:[&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] focus-within:[&::-webkit-scrollbar-thumb]:[background-clip:content-box] [&::-webkit-scrollbar-thumb:hover]:bg-[color:color-mix(in_srgb,_var(--text)_38%,_transparent)] [&::-webkit-scrollbar-thumb:hover]:[background-clip:content-box] [&::-webkit-scrollbar-corner]:bg-transparent data-[fade-top]:[-webkit-mask-composite:source-in] data-[fade-top]:[mask-composite:intersect] data-[fade-bottom]:[-webkit-mask-composite:source-in] data-[fade-bottom]:[mask-composite:intersect] data-[fade-left]:[-webkit-mask-composite:source-in] data-[fade-left]:[mask-composite:intersect] data-[fade-right]:[-webkit-mask-composite:source-in] data-[fade-right]:[mask-composite:intersect] data-[fade-top]:[mask-image:linear-gradient(to_bottom,_transparent_0,_#000_22px)] data-[fade-bottom]:[mask-image:linear-gradient(to_top,_transparent_0,_#000_22px)] [&[data-fade-top][data-fade-bottom]]:[mask-image:linear-gradient(to_bottom,_transparent_0,_#000_22px,_#000_calc(100%_-_22px),_transparent_100%)] data-[fade-left]:[mask-image:linear-gradient(to_right,_transparent_0,_#000_22px)] data-[fade-right]:[mask-image:linear-gradient(to_left,_transparent_0,_#000_22px)] [&[data-fade-left][data-fade-right]]:[mask-image:linear-gradient(to_right,_transparent_0,_#000_22px,_#000_calc(100%_-_22px),_transparent_100%)]",
  "vertical": "overflow-x-hidden overflow-y-auto",
  "horizontal": "overflow-x-auto overflow-y-hidden",
  "visible": "[scrollbar-color:var(--lui-scroll-duim)_transparent] [&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] [&::-webkit-scrollbar-thumb]:[background-clip:content-box]",
};

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Welke richting mag scrollen. */
  orientation?: "vertical" | "horizontal" | "both";
  /** Vaste hoogte; zonder dit bepaalt de ouder de hoogte. */
  height?: number | string;
  maxHeight?: number | string;
  /** Vervaging aan de randen zolang er meer inhoud is (standaard aan). */
  fade?: boolean;
  /** Balk blijft altijd zichtbaar in plaats van alleen bij hoveren. */
  alwaysVisible?: boolean;
}

/**
 * ScrollArea — scrollbaar vlak met een smalle, ingetogen scrollbalk en
 * vervaging aan de randen zolang er meer inhoud is.
 *
 * De balk is de echte scrollbalk van de browser, alleen anders opgemaakt:
 * zo blijven vegen, scrollwiel en toetsenbord werken zoals gebruikers verwachten.
 */
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { orientation = "vertical", height, maxHeight, fade = true, alwaysVisible, className, children, style, onScroll, ...rest },
  ref
) {
  const eigen = React.useRef<HTMLDivElement | null>(null);
  const [randen, setRanden] = React.useState({ boven: false, onder: false, links: false, rechts: false });

  const meet = React.useCallback(() => {
    const node = eigen.current;
    if (!node || !fade) return;
    const speling = 2;
    setRanden({
      boven: node.scrollTop > speling,
      onder: node.scrollTop + node.clientHeight < node.scrollHeight - speling,
      links: node.scrollLeft > speling,
      rechts: node.scrollLeft + node.clientWidth < node.scrollWidth - speling,
    });
  }, [fade]);

  React.useEffect(() => {
    meet();
    const node = eigen.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(meet);
    observer.observe(node);
    for (const kind of Array.from(node.children)) observer.observe(kind);
    return () => observer.disconnect();
  }, [meet, children]);

  return (
    <div
      ref={(node) => {
        eigen.current = node;
        if (typeof ref === "function") ref(node as HTMLDivElement);
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
      }}
      className={cn("[--lui-scroll-duim:color-mix(in_srgb,_var(--text)_22%,_transparent)] relative min-h-0 overflow-auto [scrollbar-width:thin] [scrollbar-color:transparent_transparent] [transition:scrollbar-color_var(--dur)_var(--ease)] [overscroll-behavior:contain] hover:[scrollbar-color:var(--lui-scroll-duim)_transparent] focus-within:[scrollbar-color:var(--lui-scroll-duim)_transparent] [&::-webkit-scrollbar]:w-[10px] [&::-webkit-scrollbar]:h-[10px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:[background-clip:content-box] [&::-webkit-scrollbar-thumb]:[transition:background_var(--dur)_var(--ease)] hover:[&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] hover:[&::-webkit-scrollbar-thumb]:[background-clip:content-box] focus-within:[&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] focus-within:[&::-webkit-scrollbar-thumb]:[background-clip:content-box] [&::-webkit-scrollbar-thumb:hover]:bg-[color:color-mix(in_srgb,_var(--text)_38%,_transparent)] [&::-webkit-scrollbar-thumb:hover]:[background-clip:content-box] [&::-webkit-scrollbar-corner]:bg-transparent data-[fade-top]:[-webkit-mask-composite:source-in] data-[fade-top]:[mask-composite:intersect] data-[fade-bottom]:[-webkit-mask-composite:source-in] data-[fade-bottom]:[mask-composite:intersect] data-[fade-left]:[-webkit-mask-composite:source-in] data-[fade-left]:[mask-composite:intersect] data-[fade-right]:[-webkit-mask-composite:source-in] data-[fade-right]:[mask-composite:intersect] data-[fade-top]:[mask-image:linear-gradient(to_bottom,_transparent_0,_#000_22px)] data-[fade-bottom]:[mask-image:linear-gradient(to_top,_transparent_0,_#000_22px)] [&[data-fade-top][data-fade-bottom]]:[mask-image:linear-gradient(to_bottom,_transparent_0,_#000_22px,_#000_calc(100%_-_22px),_transparent_100%)] data-[fade-left]:[mask-image:linear-gradient(to_right,_transparent_0,_#000_22px)] data-[fade-right]:[mask-image:linear-gradient(to_left,_transparent_0,_#000_22px)] [&[data-fade-left][data-fade-right]]:[mask-image:linear-gradient(to_right,_transparent_0,_#000_22px,_#000_calc(100%_-_22px),_transparent_100%)]", `${KLASSEN_SCROLL[String(orientation)] ?? ""}`, alwaysVisible && "[scrollbar-color:var(--lui-scroll-duim)_transparent] [&::-webkit-scrollbar-thumb]:bg-[color:var(--lui-scroll-duim)] [&::-webkit-scrollbar-thumb]:[background-clip:content-box]", className)}
      style={{ height, maxHeight, ...style }}
      data-fade-top={fade && randen.boven ? "" : undefined}
      data-fade-bottom={fade && randen.onder ? "" : undefined}
      data-fade-left={fade && randen.links ? "" : undefined}
      data-fade-right={fade && randen.rechts ? "" : undefined}
      onScroll={(event) => {
        onScroll?.(event);
        meet();
      }}
      {...rest}
    >
      {children}
    </div>
  );
});
