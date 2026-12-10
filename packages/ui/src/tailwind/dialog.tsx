"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { Slot } from "../lib/slot";
import { useControllableState, useEscapeKey, useFocusTrap, useLockScroll, usePresence } from "../lib/hooks";
import { Button } from "./button";
import { Icon } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_DIALOG: Record<string, string> = {
  "body": "[.ui-command-dialog_&]:p-0 py-[18px] px-[22px] overflow-y-auto flex-1 min-h-0 [.ui-dialog-header+&]:pt-[16px]",
  "sm": "max-w-[min(380px,_calc(100vw_-_48px))]",
  "md": "max-w-[min(480px,_calc(100vw_-_48px))]",
  "lg": "max-w-[min(640px,_calc(100vw_-_48px))]",
  "xl": "max-w-[min(840px,_calc(100vw_-_48px))]",
  "full": "max-w-[calc(100vw_-_48px)] w-full h-[calc(100vh_-_48px)]",
  "close": "absolute top-[14px] right-[14px] z-[1]",
  "header": "ui-dialog-header p-[22px_22px_0] pr-[52px] flex flex-col gap-[5px]",
  "title": "text-xl font-[650] tracking-[-0.02em] text-text",
  "description": "text-[13.5px] text-text-3 leading-[1.5]",
  "footer": "flex gap-[10px] justify-end p-[4px_22px_20px] flex-none max-[560px]:flex-col-reverse max-[560px]:[&>*]:w-full max-[560px]:[&>*]:justify-center",
};

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const DialogContext = React.createContext<DialogContextValue | null>(null);

function useDialog(component: string): DialogContextValue {
  const context = React.useContext(DialogContext);
  if (!context) throw new Error(`<${component}> moet binnen <Dialog> staan.`);
  return context;
}

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** Dialog — modaal venster met overlay, focus-trap en Escape-afhandeling. */
export function Dialog({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  return (
    <DialogContext.Provider
      value={{
        open: isOpen,
        setOpen: setIsOpen,
        titleId: `lui-dialog-title-${id}`,
        descriptionId: `lui-dialog-desc-${id}`,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger({ asChild, onClick, ...rest }, ref) {
    const { setOpen } = useDialog("DialogTrigger");
    const Comp = (asChild ? Slot : "button") as React.ElementType;
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          setOpen(true);
        }}
        {...rest}
      />
    );
  }
);

/** Sluit de dialog; wikkel er een knop in met `asChild`. */
export const DialogClose = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(function DialogClose(
  { asChild, onClick, ...rest },
  ref
) {
  const { setOpen } = useDialog("DialogClose");
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : "button"}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        setOpen(false);
      }}
      {...rest}
    />
  );
});

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl" | "full";
  /** Verbergt het kruisje rechtsboven. */
  hideClose?: boolean;
  /** Klik op de overlay sluit niet. */
  static?: boolean;
  /** Hoe het venster verschijnt en verdwijnt. */
  animation?: DialogAnimation;
}

/**
 * sheet schuift als bottom sheet van onderaan het scherm in; zoom groeit uit de knop
 * waarmee je het venster opende. De rest speelt in het midden van het scherm.
 */
export type DialogAnimation = "default" | "fade" | "slide-up" | "scale" | "swing" | "flip" | "blur" | "unfold" | "rotate" | "sheet" | "zoom";

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(
    { size = "md", hideClose, static: isStatic, animation = "default", className, children, ...rest },
    ref
  ) {
    const { open, setOpen, titleId, descriptionId } = useDialog("DialogContent");
    const panelRef = React.useRef<HTMLDivElement>(null);

    const { render, state } = usePresence(open, panelRef);

    // Zoom: onthoud de knop waarmee het venster openging, vóór de focus verhuist.
    const opener = React.useRef<Element | null>(null);
    if (open && !opener.current && typeof document !== "undefined") opener.current = document.activeElement;
    // De Portal hangt het paneel soms pas later in de DOM; daarom in de ref-callback rekenen.
    const zetOorsprong = (panel: HTMLDivElement | null) => {
      const bron = opener.current;
      if (animation !== "zoom" || !panel || !bron || bron === document.body || panel.style.transformOrigin) return;
      const a = bron.getBoundingClientRect();
      const b = panel.getBoundingClientRect();
      panel.style.transformOrigin = `${a.left + a.width / 2 - b.left}px ${a.top + a.height / 2 - b.top}px`;
    };
    React.useEffect(() => {
      if (!render) opener.current = null;
    }, [render]);

    useEscapeKey(() => setOpen(false), open);
    useLockScroll(open);
    useFocusTrap(panelRef, open);

    if (!render) return null;

    return (
      <Portal>
        <div
          className="fixed inset-0 z-[var(--z-overlay)] grid place-items-center p-[24px] bg-overlay [animation:lui-overlay-in_.15s_var(--ease)_both] max-[560px]:p-[14px] data-[state=closed]:[animation:lui-overlay-out_.16s_var(--ease)_both] data-[sheet]:[place-items:end_center] data-[sheet]:p-0 motion-reduce:[animation-duration:.01ms]! motion-reduce:data-[state=closed]:[animation-duration:.01ms]!"
          data-state={state}
          data-sheet={animation === "sheet" ? "" : undefined}
          onMouseDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (!isStatic) {
              setOpen(false);
              return;
            }
            // Statisch: niet sluiten, maar kort "veren" zodat duidelijk is dat
            // je eerst een keuze moet maken.
            const panel = panelRef.current;
            if (!panel || typeof panel.animate !== "function") return;
            if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
            panel.animate(
              [{ transform: "scale(1)" }, { transform: "scale(1.025)" }, { transform: "scale(.995)" }, { transform: "scale(1)" }],
              { duration: 320, easing: "cubic-bezier(.3, 1.3, .5, 1)" }
            );
          }}
        >
          <div className="absolute inset-0 pointer-events-none [backdrop-filter:blur(3px)] [-webkit-backdrop-filter:blur(3px)]" aria-hidden="true" />
          <div
            ref={(node) => {
              (panelRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
              zetOorsprong(node);
              if (typeof ref === "function") ref(node as HTMLDivElement);
              else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            data-state={state}
            data-animation={animation === "default" ? undefined : animation}
            className={cn("relative bg-surface border border-solid border-border rounded-xl shadow-xl w-full max-w-[calc(100vw_-_48px)] max-h-[calc(100vh_-_48px)] flex flex-col overflow-hidden [animation:lui-dialog-in_.22s_var(--ease-out)_both] data-[state=closed]:[animation:lui-dialog-out_.16s_var(--ease)_both] data-[animation=fade]:[animation:lui-dlg-fade-in_.3s_var(--ease-out)_both] [&[data-animation='fade'][data-state='closed']]:[animation:lui-dlg-fade-out_.2s_var(--ease)_both] data-[animation=slide-up]:[animation:lui-dlg-slide-up-in_.3s_var(--ease-out)_both] [&[data-animation='slide-up'][data-state='closed']]:[animation:lui-dlg-slide-up-out_.2s_var(--ease)_both] data-[animation=scale]:[animation:lui-dlg-scale-in_.45s_var(--ease-pop)_both] [&[data-animation='scale'][data-state='closed']]:[animation:lui-dlg-scale-out_.2s_var(--ease)_both] data-[animation=swing]:[animation:lui-dlg-swing-in_.45s_var(--ease-pop)_both] [&[data-animation='swing'][data-state='closed']]:[animation:lui-dlg-swing-out_.2s_var(--ease)_both] data-[animation=flip]:[animation:lui-dlg-flip-in_.45s_var(--ease-pop)_both] [&[data-animation='flip'][data-state='closed']]:[animation:lui-dlg-flip-out_.2s_var(--ease)_both] data-[animation=blur]:[animation:lui-dlg-blur-in_.3s_var(--ease-out)_both] [&[data-animation='blur'][data-state='closed']]:[animation:lui-dlg-blur-out_.2s_var(--ease)_both] data-[animation=unfold]:[animation:lui-dlg-unfold-in_.45s_var(--ease-pop)_both] [&[data-animation='unfold'][data-state='closed']]:[animation:lui-dlg-unfold-out_.2s_var(--ease)_both] data-[animation=rotate]:[animation:lui-dlg-rotate-in_.45s_var(--ease-pop)_both] [&[data-animation='rotate'][data-state='closed']]:[animation:lui-dlg-rotate-out_.2s_var(--ease)_both] data-[animation=sheet]:max-w-[min(560px,_100vw)] data-[animation=sheet]:max-h-[calc(100vh_-_40px)] data-[animation=sheet]:border-b-0 data-[animation=sheet]:rounded-[var(--r-xl)_var(--r-xl)_0_0] data-[animation=sheet]:[animation:lui-dlg-sheet-in_.38s_var(--ease-out)_both] data-[animation=sheet]:before:content-[''] data-[animation=sheet]:before:flex-none data-[animation=sheet]:before:self-center data-[animation=sheet]:before:w-[38px] data-[animation=sheet]:before:h-[4px] data-[animation=sheet]:before:mt-[9px] data-[animation=sheet]:before:rounded-full data-[animation=sheet]:before:bg-border-strong [&[data-animation='sheet'][data-state='closed']]:[animation:lui-dlg-sheet-out_.24s_var(--ease)_both] data-[animation=zoom]:[animation:lui-dlg-zoom-in_.42s_var(--ease-pop)_both] [&[data-animation='zoom'][data-state='closed']]:[animation:lui-dlg-zoom-out_.2s_var(--ease)_both] motion-reduce:[animation-duration:.01ms]! motion-reduce:data-[state=closed]:[animation-duration:.01ms]! motion-reduce:data-[animation]:[animation-duration:.01ms]!", `${KLASSEN_DIALOG[String(size)] ?? ""}`, className)}
            {...rest}
          >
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
          </div>
        </div>
      </Portal>
    );
  }
);

export const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogHeader({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("ui-dialog-header p-[22px_22px_0] pr-[52px] flex flex-col gap-[5px]", className)} {...rest} />;
  }
);

export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function DialogTitle({ className, ...rest }, ref) {
    const { titleId } = useDialog("DialogTitle");
    return <h2 ref={ref} id={titleId} className={cn("text-xl font-[650] tracking-[-0.02em] text-text", className)} {...rest} />;
  }
);

export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function DialogDescription({ className, ...rest }, ref) {
  const { descriptionId } = useDialog("DialogDescription");
  return <p ref={ref} id={descriptionId} className={cn("text-[13.5px] text-text-3 leading-[1.5]", className)} {...rest} />;
});

export const DialogBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogBody({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("[.ui-command-dialog_&]:p-0 py-[18px] px-[22px] overflow-y-auto flex-1 min-h-0 [.ui-dialog-header+&]:pt-[16px]", className)} {...rest} />;
  }
);

export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DialogFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex gap-[10px] justify-end p-[4px_22px_20px] flex-none max-[560px]:flex-col-reverse max-[560px]:[&>*]:w-full max-[560px]:[&>*]:justify-center", className)} {...rest} />;
  }
);
