"use client";
import * as React from "react";
import { cn } from "./tw";
import { useOutsideClick } from "../lib/hooks";

export interface LongPressMenuItem {
  label: string;
  icon?: React.ReactNode;
  onSelect?: () => void;
  /** Rood, voor iets als verwijderen. */
  danger?: boolean;
}

export interface LongPressMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** De inhoud van de tegel (bv. een afbeelding of icoon). */
  children: React.ReactNode;
  items: LongPressMenuItem[];
  /** Hoe lang (ms) je moet vasthouden. */
  delay?: number;
  /** Naam van de tegel voor schermlezers. */
  label: string;
  /** Wordt aangeroepen bij een korte klik. */
  onPress?: () => void;
}

/**
 * LongPressMenu — hou een tegel even ingedrukt: een ring vult zich en daarna springt een menu open.
 * Met het toetsenbord opent Enter, Spatie of de contextmenutoets het menu meteen.
 */
export const LongPressMenu = React.forwardRef<HTMLDivElement, LongPressMenuProps>(function LongPressMenu(
  { children, items, delay = 450, label, onPress, className, style, ...rest },
  ref
) {
  const [open, setOpen] = React.useState(false);
  const [houdt, setHoudt] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const geopend = React.useRef(false);
  const wortel = React.useRef<HTMLDivElement>(null);
  const knop = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const id = React.useId();

  React.useEffect(() => () => clearTimeout(timer.current), []);
  useOutsideClick([wortel], () => setOpen(false), open);

  React.useEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [open]);

  const sluit = (focus = true) => {
    setOpen(false);
    if (focus) knop.current?.focus();
  };
  const stop = () => {
    clearTimeout(timer.current);
    setHoudt(false);
  };

  return (
    <div
      ref={(el) => {
        wortel.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      className={cn("ui-lpm relative inline-block", className)}
      data-open={open ? "" : undefined}
      style={{ ...style, ["--lui-lpm-d" as string]: `${delay}ms` }}
      {...rest}
    >
      <button
        ref={knop}
        type="button"
        className="ui-lpm-trigger relative grid place-items-center w-[64px] h-[64px] p-0 border border-solid border-border rounded-lg bg-surface-2 text-text-2 cursor-pointer select-none [-webkit-user-select:none] [-webkit-touch-callout:none] [transition:transform_var(--dur)_var(--ease-pop),_box-shadow_var(--dur)_var(--ease)] focus-visible:outline-none focus-visible:shadow-ring data-[holding]:[transform:scale(.92)] data-[holding]:[transition:transform_var(--lui-lpm-d,_450ms)_var(--ease)] [.ui-lpm[data-open]_&]:[transform:scale(1.04)] [.ui-lpm[data-open]_&]:shadow-md motion-reduce:[transition:none] motion-reduce:[transform:none] motion-reduce:data-[holding]:[transition:none] motion-reduce:data-[holding]:[transform:none]"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        data-holding={houdt ? "" : undefined}
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.button > 0) return;
          geopend.current = false;
          setHoudt(true);
          timer.current = setTimeout(() => {
            geopend.current = true;
            setHoudt(false);
            setOpen(true);
            if (typeof navigator !== "undefined") navigator.vibrate?.(10);
          }, delay);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onClick={(event) => {
          if (event.detail === 0) return setOpen((o) => !o);
          if (!geopend.current) onPress?.();
        }}
        onKeyDown={(event) => {
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {children}
        <span className="absolute inset-[-4px] rounded-[calc(var(--r-lg)_+_4px)] border-[2px] border-solid border-accent opacity-[0] pointer-events-none [clip-path:inset(0_100%_0_0)] [.ui-lpm-trigger[data-holding]_&]:opacity-[1] [.ui-lpm-trigger[data-holding]_&]:[animation:lui-lpm-vul_var(--lui-lpm-d,_450ms)_linear_forwards]" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={label}
          className="absolute top-[calc(100%_+_8px)] left-0 z-[20] flex flex-col gap-[2px] min-w-[160px] p-[6px] border border-solid border-border rounded-lg bg-surface shadow-md [transform-origin:24px_0] [animation:lui-lpm-open_.28s_var(--ease-pop)] motion-reduce:[animation:none]"
          onKeyDown={(event) => {
            const lijst = Array.from(menu.current!.querySelectorAll<HTMLElement>("[role=menuitem]"));
            const i = lijst.indexOf(document.activeElement as HTMLElement);
            const naar = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: lijst.length - 1 }[event.key];
            if (event.key === "Escape" || event.key === "Tab") {
              if (event.key === "Escape") event.preventDefault();
              sluit(event.key === "Escape");
            } else if (naar !== undefined) {
              event.preventDefault();
              lijst[(naar + lijst.length) % lijst.length]?.focus();
            }
          }}
        >
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="ui-lpm-item flex items-center gap-[10px] h-[34px] py-0 px-[10px] border-0 rounded-md bg-transparent text-text text-sm font-[550] text-left cursor-pointer [animation:lui-lpm-item_.3s_var(--ease-out)_both] [animation-delay:calc(var(--lui-lpm-i,_0)_*_40ms)] hover:outline-none hover:bg-surface-2 focus-visible:outline-none focus-visible:bg-surface-2 data-[danger]:text-red motion-reduce:[animation:none]"
              data-danger={item.danger ? "" : undefined}
              style={{ ["--lui-lpm-i" as string]: i }}
              onClick={() => {
                sluit();
                item.onSelect?.();
              }}
            >
              {item.icon && <span className="grid place-items-center text-text-3 [.ui-lpm-item[data-danger]_&]:text-[color:inherit]" aria-hidden="true">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});
