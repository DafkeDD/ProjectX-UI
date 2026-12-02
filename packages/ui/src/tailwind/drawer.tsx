"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { Slot } from "../lib/slot";
import { useControllableState, useEscapeKey, useFocusTrap, useLockScroll, usePresence } from "../lib/hooks";
import { Button } from "./button";
import { Icon } from "../icons/icon";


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

interface DrawerContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

function useDrawer(component: string): DrawerContextValue {
  const context = React.useContext(DrawerContext);
  if (!context) throw new Error(`<${component}> moet binnen <Drawer> staan.`);
  return context;
}

/** Zodat een eigen paneel (zoals de motion-variant) in dezelfde Drawer kan hangen. */
export function useDrawerContext(component = "DrawerContent"): DrawerContextValue {
  return useDrawer(component);
}

export type { DrawerContextValue };

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** Drawer — paneel dat vanaf een zijkant inschuift (ook wel "sheet"). */
export function Drawer({ open, defaultOpen = false, onOpenChange, children }: DrawerProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = React.useId();

  return (
    <DrawerContext.Provider value={{ open: isOpen, setOpen: setIsOpen, titleId: `lui-drawer-title-${id}` }}>
      {children}
    </DrawerContext.Provider>
  );
}

export interface DrawerTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const DrawerTrigger = React.forwardRef<HTMLButtonElement, DrawerTriggerProps>(
  function DrawerTrigger({ asChild, onClick, ...rest }, ref) {
    const { setOpen } = useDrawer("DrawerTrigger");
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

export const DrawerClose = React.forwardRef<HTMLButtonElement, DrawerTriggerProps>(function DrawerClose(
  { asChild, onClick, ...rest },
  ref
) {
  const { setOpen } = useDrawer("DrawerClose");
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

export interface DrawerContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: "left" | "right" | "top" | "bottom";
  /** Breedte (links/rechts) of hoogte (boven/onder). */
  size?: number | string;
  hideClose?: boolean;
}

export const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(
  function DrawerContent({ side = "right", size, hideClose, className, children, style, ...rest }, ref) {
    const { open, setOpen, titleId } = useDrawer("DrawerContent");
    const panelRef = React.useRef<HTMLDivElement>(null);

    const { render, state } = usePresence(open, panelRef, 300);

    useEscapeKey(() => setOpen(false), open);
    useLockScroll(open);
    useFocusTrap(panelRef, open);

    if (!render) return null;
    const horizontal = side === "left" || side === "right";

    return (
      <Portal>
        <div
          className="fixed inset-0 z-[var(--z-overlay)] place-items-center bg-overlay [animation:lui-overlay-in_.15s_var(--ease)_both] max-[560px]:p-[14px] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms] block p-0 data-[state=closed]:[animation:lui-overlay-out_.2s_var(--ease)_both]"
          data-state={state}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={(node) => {
              (panelRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
              if (typeof ref === "function") ref(node as HTMLDivElement);
              else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            data-state={state}
            className={cn("fixed bg-surface shadow-xl flex flex-col overflow-hidden z-[1] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms]", `${KLASSEN_DRAWER[String(side)] ?? ""}`, className)}
            style={{ ...(size ? { [horizontal ? "width" : "height"]: size } : {}), ...style }}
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

export const DrawerHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DrawerHeader({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("p-[22px_22px_14px] pr-[52px] flex flex-col gap-[5px] border-b border-solid border-b-border", className)} {...rest} />;
  }
);

export const DrawerTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function DrawerTitle({ className, ...rest }, ref) {
    const { titleId } = useDrawer("DrawerTitle");
    return <h2 ref={ref} id={titleId} className={cn("text-xl font-[650] tracking-[-0.02em] text-text", className)} {...rest} />;
  }
);

export const DrawerDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function DrawerDescription({ className, ...rest }, ref) {
  return <p ref={ref} className={cn("text-[13.5px] text-text-3 leading-[1.5]", className)} {...rest} />;
});

export const DrawerBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DrawerBody({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("py-[20px] px-[22px] overflow-y-auto flex-1 min-h-0", className)} {...rest} />;
  }
);

export const DrawerFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DrawerFooter({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("flex gap-[10px] justify-end py-[16px] px-[22px] border-t border-solid border-t-border flex-none", className)} {...rest} />;
  }
);
