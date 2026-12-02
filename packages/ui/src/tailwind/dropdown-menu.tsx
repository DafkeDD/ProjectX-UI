"use client";
import * as React from "react";
import { cn } from "./tw";
import { Portal } from "../lib/portal";
import { Slot, composeRefs, slotChildren } from "../lib/slot";
import { useAnchorPosition, type Align, type Side } from "../lib/anchor";
import { useControllableState, useEscapeKey, useOutsideClick, usePresence } from "../lib/hooks";
import { Icon } from "../icons/icon";

interface MenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenu(component: string): MenuContextValue {
  const context = React.useContext(MenuContext);
  if (!context) throw new Error(`<${component}> moet binnen <DropdownMenu> staan.`);
  return context;
}

/**
 * Zodat een ander menu (zoals ContextMenu) dezelfde context kan aanbieden en
 * DropdownMenuItem, -Label, -Separator en -Group daarin gewoon blijven werken.
 */
export const MenuProvider = MenuContext.Provider;
export type { MenuContextValue };

const ITEM_SELECTOR = '[data-lui-menuitem]:not([data-disabled])';

export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** DropdownMenu — actiemenu met volledige toetsenbordnavigatie. */
export function DropdownMenu({ open, defaultOpen = false, onOpenChange, children }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <MenuContext.Provider value={{ open: isOpen, setOpen: setIsOpen, anchorRef, contentRef }}>
      {children}
    </MenuContext.Provider>
  );
}

export interface DropdownMenuTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(
  function DropdownMenuTrigger({ asChild, onClick, onKeyDown, ...rest }, ref) {
    const { open, setOpen, anchorRef, contentRef } = useMenu("DropdownMenuTrigger");
    const Comp = (asChild ? Slot : "button") as React.ElementType;

    return (
      <Comp
        ref={composeRefs(ref as React.Ref<HTMLElement>, anchorRef)}
        type={asChild ? undefined : "button"}
        aria-haspopup="menu"
        aria-expanded={open}
        data-state={open ? "open" : "closed"}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          setOpen(!open);
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(event);
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
            window.setTimeout(() => {
              const first = contentRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR);
              first?.focus();
            }, 0);
          }
        }}
        {...rest}
      />
    );
  }
);

export interface DropdownMenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: Side;
  align?: Align;
  offset?: number;
  matchWidth?: boolean;
  minWidth?: number;
}

export const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  function DropdownMenuContent(
    {
      side = "bottom",
      align = "start",
      offset = 6,
      matchWidth,
      minWidth = 200,
      className,
      children,
      style,
      onKeyDown,
      ...rest
    },
    ref
  ) {
    const { open, setOpen, anchorRef, contentRef } = useMenu("DropdownMenuContent");
    const { render: zichtbaar, state: fase } = usePresence(open, contentRef, 160);
    const position = useAnchorPosition(anchorRef, contentRef, zichtbaar, { side, align, offset, matchWidth });

    useEscapeKey(() => {
      setOpen(false);
      (anchorRef.current as HTMLElement | null)?.focus?.();
    }, open);
    useOutsideClick([anchorRef, contentRef], () => setOpen(false), open);

    React.useEffect(() => {
      if (!open) return;
      const first = contentRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR);
      first?.focus({ preventScroll: true });
    }, [open, contentRef]);

    if (!zichtbaar) return null;

    const navigeer = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      const items = Array.from(contentRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
      if (items.length === 0) return;
      const index = items.indexOf(document.activeElement as HTMLElement);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(index + 1 + items.length) % items.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (event.key === "Tab") {
        setOpen(false);
      }
    };

    return (
      <Portal>
        <div
          ref={composeRefs(ref, contentRef)}
          role="menu" data-state={fase}
          data-side={position.side}
          className={cn("[transform-origin:top] data-[side=top]:[--lui-float-y:5px] data-[side=top]:[transform-origin:bottom] data-[side=left]:[--lui-float-x:5px] data-[side=left]:[--lui-float-y:0px] data-[side=left]:[transform-origin:right] data-[side=right]:[--lui-float-x:-5px] data-[side=right]:[--lui-float-y:0px] data-[side=right]:[transform-origin:left] data-[state=closed]:[animation:lui-menu-out_.13s_var(--ease)_both] data-[state=closed]:pointer-events-none [&>:nth-child(-n+12)]:[animation:lui-item-in_.22s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:15ms] [&>:nth-child(3)]:[animation-delay:30ms] [&>:nth-child(4)]:[animation-delay:45ms] [&>:nth-child(5)]:[animation-delay:60ms] [&>:nth-child(6)]:[animation-delay:75ms] [&>:nth-child(7)]:[animation-delay:90ms] [&>:nth-child(8)]:[animation-delay:105ms] [&>:nth-child(n+9)]:[animation-delay:120ms] z-[var(--z-popover)] bg-surface border border-solid border-border rounded-md shadow-lg p-[5px] overflow-y-auto [overscroll-behavior:contain] [animation:lui-menu-in_var(--dur-fast)_var(--ease)_both]", className)}
          style={{ minWidth, ...position.style, ...style, opacity: position.ready ? 1 : 0 }}
          {...rest}
          // Ná {...rest}: de pijltjesnavigatie mag niet wegvallen doordat de
          // gebruiker zelf een onKeyDown meegeeft. `navigeer` roept die eerst op.
          onKeyDown={navigeer}
        >
          {children}
        </div>
      </Portal>
    );
  }
);

export interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode;
  /** Sneltoets rechts in het item. */
  shortcut?: React.ReactNode;
  /** Rode variant voor destructieve acties. */
  destructive?: boolean;
  /** Sluit het menu na selectie (standaard aan). */
  closeOnSelect?: boolean;
  asChild?: boolean;
}

export const DropdownMenuItem = React.forwardRef<HTMLButtonElement, DropdownMenuItemProps>(
  function DropdownMenuItem(
    { icon, shortcut, destructive, closeOnSelect = true, asChild, className, children, disabled, onClick, ...rest },
    ref
  ) {
    const { setOpen } = useMenu("DropdownMenuItem");
    const Comp = (asChild ? Slot : "button") as React.ElementType;
    const slot = slotChildren(asChild, children);

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        role="menuitem"
        tabIndex={-1}
        data-lui-menuitem=""
        data-disabled={disabled ? "" : undefined}
        disabled={asChild ? undefined : disabled}
        className={cn("flex items-center gap-[10px] w-full p-[calc(8px_*_var(--density))_10px] border-0 bg-transparent rounded-sm text-[13.5px] font-medium text-text text-left cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] no-underline [&:hover:not([data-disabled])]:bg-surface-3 [&:hover:not([data-disabled])]:outline-none [&:focus-visible:not([data-disabled])]:bg-surface-3 [&:focus-visible:not([data-disabled])]:outline-none data-[disabled]:opacity-[.45] data-[disabled]:cursor-not-allowed", destructive && "ui-menu-item-destructive text-red [&:hover:not([data-disabled])]:bg-red-tint [&:focus-visible:not([data-disabled])]:bg-red-tint", className)}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          if (disabled) return;
          onClick?.(event);
          if (closeOnSelect) setOpen(false);
        }}
        {...rest}
      >
        {slot.wrap(
          <>
            {icon && <span className="inline-flex text-text-3 flex-none [&_svg]:w-[16px] [&_svg]:h-[16px] [.ui-menu-item-destructive_&]:text-red">{icon}</span>}
            <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{slot.inner}</span>
            {shortcut && <span className="flex-none text-[11.5px] text-text-3 font-mono tracking-[.02em]">{shortcut}</span>}
          </>
        )}
      </Comp>
    );
  }
);

export interface DropdownMenuCheckboxItemProps extends Omit<DropdownMenuItemProps, "icon"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const DropdownMenuCheckboxItem = React.forwardRef<HTMLButtonElement, DropdownMenuCheckboxItemProps>(
  function DropdownMenuCheckboxItem({ checked, onCheckedChange, closeOnSelect = false, children, ...rest }, ref) {
    return (
      <DropdownMenuItem
        ref={ref}
        role="menuitemcheckbox"
        aria-checked={checked}
        closeOnSelect={closeOnSelect}
        icon={
          <span className={cn("w-[16px] h-[16px] rounded-[4px] flex-none border-[1.5px] border-solid border-border-strong grid place-items-center text-accent-fg", checked && "bg-accent border-accent")}>
            {checked && <Icon name="check" size={13} strokeWidth={3} />}
          </span>
        }
        onClick={() => onCheckedChange?.(!checked)}
        {...rest}
      >
        {children}
      </DropdownMenuItem>
    );
  }
);

export const DropdownMenuLabel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DropdownMenuLabel({ className, ...rest }, ref) {
    return <div ref={ref} className={cn("p-[7px_10px_5px] text-[11px] font-[650] tracking-[.06em] uppercase text-text-3", className)} {...rest} />;
  }
);

export const DropdownMenuSeparator = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DropdownMenuSeparator({ className, ...rest }, ref) {
    return <div ref={ref} role="separator" className={cn("h-[1px] bg-border my-[4px] mx-[6px]", className)} {...rest} />;
  }
);

export const DropdownMenuGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function DropdownMenuGroup({ className, ...rest }, ref) {
    return <div ref={ref} role="group" className={cn("flex flex-col", className)} {...rest} />;
  }
);
