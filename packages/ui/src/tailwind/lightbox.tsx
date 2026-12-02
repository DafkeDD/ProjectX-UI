"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Portal } from "../lib/portal";
import { useControllableState, useEscapeKey, useFocusTrap, useLockScroll } from "../lib/hooks";

export interface LightboxItem {
  src: string;
  alt?: string;
  caption?: React.ReactNode;
  /** Kleinere versie voor het rijtje miniaturen. */
  thumb?: string;
}

export interface LightboxProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: LightboxItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Rijtje miniaturen onderaan. */
  thumbnails?: boolean;
  /** Zoomen met de knoppen, het scrollwiel of dubbelklikken. */
  zoomable?: boolean;
  maxZoom?: number;
  /** Van de laatste terug naar de eerste. */
  loop?: boolean;
  closeLabel?: string;
}

/**
 * Lightbox — afbeeldingen schermvullend bekijken, met pijltjes, miniaturen en
 * zoom. Escape sluit, pijltjes bladeren, de focus blijft binnen het venster.
 */
export const Lightbox = React.forwardRef<HTMLDivElement, LightboxProps>(function Lightbox(
  {
    items,
    open,
    onOpenChange,
    index,
    defaultIndex = 0,
    onIndexChange,
    thumbnails = true,
    zoomable = true,
    maxZoom = 4,
    loop = true,
    closeLabel = "Sluiten",
    className,
    ...rest
  },
  ref
) {
  const [huidig, setHuidig] = useControllableState<number>({
    value: index,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });

  const [zoom, setZoom] = React.useState(1);
  const [verschuiving, setVerschuiving] = React.useState({ x: 0, y: 0 });
  const paneel = React.useRef<HTMLDivElement>(null);

  useEscapeKey(() => onOpenChange(false), open);
  useLockScroll(open);
  useFocusTrap(paneel, open);

  /* Elke wissel begint weer op ware grootte. */
  React.useEffect(() => {
    setZoom(1);
    setVerschuiving({ x: 0, y: 0 });
  }, [huidig, open]);

  const ga = React.useCallback(
    (richting: number) => {
      const volgende = huidig + richting;
      if (volgende < 0) setHuidig(loop ? items.length - 1 : 0);
      else if (volgende >= items.length) setHuidig(loop ? 0 : items.length - 1);
      else setHuidig(volgende);
    },
    [huidig, items.length, loop, setHuidig]
  );

  React.useEffect(() => {
    if (!open) return;
    const opToets = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") ga(1);
      if (event.key === "ArrowLeft") ga(-1);
      if (event.key === "0") setZoom(1);
    };
    window.addEventListener("keydown", opToets);
    return () => window.removeEventListener("keydown", opToets);
  }, [open, ga]);

  const sleep = React.useRef<{ x: number; y: number; start: { x: number; y: number } } | null>(null);

  if (!open || items.length === 0) return null;
  const item = items[Math.min(Math.max(huidig, 0), items.length - 1)];

  const zetZoom = (volgende: number) => {
    const geklemd = Math.min(Math.max(volgende, 1), maxZoom);
    setZoom(geklemd);
    if (geklemd === 1) setVerschuiving({ x: 0, y: 0 });
  };

  return (
    <Portal>
      <div
        ref={ref}
        className={cn("fixed inset-0 z-[var(--z-overlay)] grid place-items-center", className)}
        role="dialog"
        aria-modal="true"
        aria-label={item.alt ?? "Afbeelding"}
        {...rest}
      >
        <div className="absolute inset-0 bg-[color:rgba(2,_6,_23,_.82)] [backdrop-filter:blur(2px)] [animation:lui-lightbox-in_var(--dur)_var(--ease-out)] motion-reduce:[animation:none]" onClick={() => onOpenChange(false)} />

        <div className="relative z-[1] outline-none flex flex-col gap-[10px] w-[min(1100px,_94vw)] max-h-[92vh] p-[10px]" ref={paneel} tabIndex={-1}>
          <div className="flex items-center justify-between gap-[12px]">
            <span className="text-sm text-[color:rgba(255,_255,_255,_.72)] tabular-nums">
              {huidig + 1} / {items.length}
            </span>
            <div className="flex items-center gap-[4px]">
              {zoomable && (
                <>
                  <button
                    type="button"
                    className="grid place-items-center w-[34px] h-[34px] p-0 border-0 rounded-sm bg-[color:rgba(255,_255,_255,_.1)] text-[color:#fff] cursor-pointer [transition:background_var(--dur-fast)] [&:hover:not(:disabled)]:bg-[color:rgba(255,_255,_255,_.2)] disabled:opacity-[.35] disabled:cursor-not-allowed focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                    onClick={() => zetZoom(zoom - 0.5)}
                    disabled={zoom <= 1}
                    aria-label="Uitzoomen"
                  >
                    <Icon name="minus" size={17} />
                  </button>
                  <span className="min-w-[48px] text-center text-[12px] text-[color:rgba(255,_255,_255,_.72)] tabular-nums">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    className="grid place-items-center w-[34px] h-[34px] p-0 border-0 rounded-sm bg-[color:rgba(255,_255,_255,_.1)] text-[color:#fff] cursor-pointer [transition:background_var(--dur-fast)] [&:hover:not(:disabled)]:bg-[color:rgba(255,_255,_255,_.2)] disabled:opacity-[.35] disabled:cursor-not-allowed focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                    onClick={() => zetZoom(zoom + 0.5)}
                    disabled={zoom >= maxZoom}
                    aria-label="Inzoomen"
                  >
                    <Icon name="plus" size={17} />
                  </button>
                </>
              )}
              <button
                type="button"
                className="grid place-items-center w-[34px] h-[34px] p-0 border-0 rounded-sm bg-[color:rgba(255,_255,_255,_.1)] text-[color:#fff] cursor-pointer [transition:background_var(--dur-fast)] [&:hover:not(:disabled)]:bg-[color:rgba(255,_255,_255,_.2)] disabled:opacity-[.35] disabled:cursor-not-allowed focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                onClick={() => onOpenChange(false)}
                aria-label={closeLabel}
              >
                <Icon name="x" size={18} />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 min-h-0 grid place-items-center overflow-hidden"
            onWheel={
              zoomable
                ? (event) => {
                    if (!event.ctrlKey && !event.metaKey && zoom === 1) return;
                    event.preventDefault();
                    zetZoom(zoom - Math.sign(event.deltaY) * 0.3);
                  }
                : undefined
            }
            onDoubleClick={zoomable ? () => zetZoom(zoom > 1 ? 1 : 2) : undefined}
          >
            {items.length > 1 && (
              <button
                type="button"
                className="absolute top-[50%] [transform:translateY(-50%)] z-[1] grid place-items-center w-[42px] h-[42px] p-0 border-0 rounded-full bg-[color:rgba(255,_255,_255,_.12)] text-[color:#fff] cursor-pointer [transition:background_var(--dur-fast)] data-[side=prev]:start-[6px] data-[side=next]:end-[6px] [&:hover:not(:disabled)]:bg-[color:rgba(255,_255,_255,_.24)] disabled:opacity-[.3] disabled:cursor-not-allowed focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                data-side="prev"
                onClick={() => ga(-1)}
                disabled={!loop && huidig === 0}
                aria-label="Vorige"
              >
                <Icon name="chevronLeft" size={22} />
              </button>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.src}
              alt={item.alt ?? ""}
              className="max-w-full max-h-[72vh] block rounded-sm select-none [transition:transform_var(--dur)_var(--ease-out)] active:[transition:none] motion-reduce:[transition:none]"
              draggable={false}
              style={{
                transform: `translate(${verschuiving.x}px, ${verschuiving.y}px) scale(${zoom})`,
                cursor: zoom > 1 ? "grab" : "default",
              }}
              onPointerDown={(event) => {
                if (zoom <= 1) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                sleep.current = { x: event.clientX, y: event.clientY, start: verschuiving };
              }}
              onPointerMove={(event) => {
                if (!sleep.current) return;
                setVerschuiving({
                  x: sleep.current.start.x + (event.clientX - sleep.current.x),
                  y: sleep.current.start.y + (event.clientY - sleep.current.y),
                });
              }}
              onPointerUp={() => (sleep.current = null)}
              onPointerCancel={() => (sleep.current = null)}
            />

            {items.length > 1 && (
              <button
                type="button"
                className="absolute top-[50%] [transform:translateY(-50%)] z-[1] grid place-items-center w-[42px] h-[42px] p-0 border-0 rounded-full bg-[color:rgba(255,_255,_255,_.12)] text-[color:#fff] cursor-pointer [transition:background_var(--dur-fast)] data-[side=prev]:start-[6px] data-[side=next]:end-[6px] [&:hover:not(:disabled)]:bg-[color:rgba(255,_255,_255,_.24)] disabled:opacity-[.3] disabled:cursor-not-allowed focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                data-side="next"
                onClick={() => ga(1)}
                disabled={!loop && huidig === items.length - 1}
                aria-label="Volgende"
              >
                <Icon name="chevronRight" size={22} />
              </button>
            )}
          </div>

          {item.caption && <p className="m-0 text-center text-sm text-[color:rgba(255,_255,_255,_.8)]">{item.caption}</p>}

          {thumbnails && items.length > 1 && (
            <div className="flex gap-[8px] justify-center flex-wrap overflow-x-auto p-[2px]" role="tablist" aria-label="Afbeeldingen">
              {items.map((thumb, i) => (
                <button
                  key={thumb.src}
                  type="button"
                  role="tab"
                  aria-selected={i === huidig}
                  className="flex-none w-[60px] h-[44px] p-0 overflow-hidden border-[2px] border-solid border-transparent rounded-xs bg-[color:rgba(255,_255,_255,_.08)] cursor-pointer opacity-[.6] [transition:opacity_var(--dur-fast),_border-color_var(--dur-fast)] [&_img]:w-full [&_img]:h-full [&_img]:object-cover [&_img]:block hover:opacity-[.9] data-[active]:opacity-[1] data-[active]:border-[color:#fff] focus-visible:[outline:2px_solid_#fff] focus-visible:outline-offset-[2px]"
                  data-active={i === huidig ? "" : undefined}
                  onClick={() => setHuidig(i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb.thumb ?? thumb.src} alt={thumb.alt ?? ""} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
});
