"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-lpm", className)}
      data-open={open ? "" : undefined}
      style={{ ...style, ["--lui-lpm-d" as string]: `${delay}ms` }}
      {...rest}
    >
      <button
        ref={knop}
        type="button"
        className="lui-lpm-trigger"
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
        <span className="lui-lpm-ring" aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={label}
          className="lui-lpm-menu"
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
              className="lui-lpm-item"
              data-danger={item.danger ? "" : undefined}
              style={{ ["--lui-lpm-i" as string]: i }}
              onClick={() => {
                sluit();
                item.onSelect?.();
              }}
            >
              {item.icon && <span className="lui-lpm-icon" aria-hidden="true">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});
