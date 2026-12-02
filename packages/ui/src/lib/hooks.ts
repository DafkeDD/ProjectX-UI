"use client";
import * as React from "react";

/** useLayoutEffect dat niet klaagt tijdens server-rendering. */
export const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** Stabiele client-check (voorkomt hydration-mismatch bij portals). */
export function useMounted(): boolean {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  return mounted;
}

/**
 * Werkt zowel controlled (`value` + `onChange`) als uncontrolled
 * (`defaultValue`). Elke interactieve component in ProjectX UI gebruikt dit.
 */
export function useControllableState<T>(options: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const { value, defaultValue, onChange } = options;
  const isControlled = value !== undefined;
  const [internal, setInternal] = React.useState<T>(defaultValue);
  const current = isControlled ? (value as T) : internal;

  const onChangeRef = React.useRef(onChange);
  useIsoLayoutEffect(() => {
    onChangeRef.current = onChange;
  });

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(currentRef.current) : next;
      if (!isControlled) setInternal(resolved);
      onChangeRef.current?.(resolved);
    },
    [isControlled]
  );

  const currentRef = React.useRef(current);
  currentRef.current = current;

  return [current, setValue];
}

/** Roept `handler` aan bij een klik buiten alle meegegeven refs. */
export function useOutsideClick(
  refs: Array<React.RefObject<HTMLElement | null>>,
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled = true
): void {
  const handlerRef = React.useRef(handler);
  handlerRef.current = handler;

  React.useEffect(() => {
    if (!enabled) return;
    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target || !document.contains(target)) return;
      for (const ref of refs) {
        if (ref.current && ref.current.contains(target)) return;
      }
      handlerRef.current(event);
    };
    document.addEventListener("mousedown", listener, true);
    document.addEventListener("touchstart", listener, true);
    return () => {
      document.removeEventListener("mousedown", listener, true);
      document.removeEventListener("touchstart", listener, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...refs]);
}

/** Escape-toets afhandelen (capture, zodat geneste lagen eerst sluiten). */
export function useEscapeKey(handler: () => void, enabled = true): void {
  const handlerRef = React.useRef(handler);
  handlerRef.current = handler;

  React.useEffect(() => {
    if (!enabled) return;
    const listener = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        handlerRef.current();
      }
    };
    document.addEventListener("keydown", listener, true);
    return () => document.removeEventListener("keydown", listener, true);
  }, [enabled]);
}

/** Blokkeert scrollen van de pagina zolang een overlay open staat. */
export function useLockScroll(enabled: boolean): void {
  React.useEffect(() => {
    if (!enabled) return;
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [enabled]);
}

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/** Houdt focus binnen een container (dialog, drawer) en herstelt hem daarna. */
export function useFocusTrap(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean
): void {
  React.useEffect(() => {
    if (!enabled || !ref.current) return;
    const node = ref.current;
    const previous = document.activeElement as HTMLElement | null;

    const focusables = () => Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = focusables()[0];
    (first ?? node).focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    node.addEventListener("keydown", onKeyDown);
    return () => {
      node.removeEventListener("keydown", onKeyDown);
      previous?.focus?.({ preventScroll: true });
    };
  }, [enabled, ref]);
}

/** Pijltjes-navigatie voor menu's, listboxen en tabs. */
export function useRovingIndex(count: number, initial = -1) {
  const [index, setIndex] = React.useState(initial);

  const move = React.useCallback(
    (delta: number) => {
      setIndex((prev) => {
        if (count === 0) return -1;
        const next = prev + delta;
        if (next < 0) return count - 1;
        if (next >= count) return 0;
        return next;
      });
    },
    [count]
  );

  return { index, setIndex, move };
}

/** Kopieert tekst naar het klembord en houdt kort een "gekopieerd"-status bij. */
export function useCopyToClipboard(timeout = 1600) {
  const [copied, setCopied] = React.useState(false);

  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), timeout);
        return true;
      } catch {
        return false;
      }
    },
    [timeout]
  );

  return { copied, copy };
}

/**
 * Houdt een element nog even in de DOM nadat het gesloten is, zodat er een
 * uitgaande animatie kan lopen. Geeft terug of er nog gerenderd moet worden en
 * in welke staat het element staat.
 *
 * De duur komt uit de CSS: het element krijgt data-state="closed" en de hook
 * wacht op animationend/transitionend, met `fallback` als vangnet wanneer er
 * geen animatie draait (bijvoorbeeld bij prefers-reduced-motion).
 */
export function usePresence(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  fallback = 220
): { render: boolean; state: "open" | "closed" } {
  const [render, setRender] = React.useState(open);

  // Bij openen meteen tonen, nog tijdens deze render: anders staat de inhoud er
  // pas een frame later en grijpt code die de focus zet ernaast.
  if (open && !render) setRender(true);

  React.useEffect(() => {
    if (open || !render) return;

    const node = ref.current;
    let timer = 0;
    let klaar = false;

    const afsluiten = () => {
      if (klaar) return;
      klaar = true;
      window.clearTimeout(timer);
      node?.removeEventListener("animationend", afsluiten);
      node?.removeEventListener("transitionend", afsluiten);
      setRender(false);
    };

    // Het vangnet mag nooit korter zijn dan de animatie zelf.
    timer = window.setTimeout(afsluiten, fallback);
    node?.addEventListener("animationend", afsluiten);
    node?.addEventListener("transitionend", afsluiten);

    return () => {
      window.clearTimeout(timer);
      node?.removeEventListener("animationend", afsluiten);
      node?.removeEventListener("transitionend", afsluiten);
    };
  }, [open, render, ref, fallback]);

  return { render, state: open ? "open" : "closed" };
}

/* ------------------------------------------------------------------ */
/* Mac of niet: ⌘ of Ctrl                                              */
/* ------------------------------------------------------------------ */

/** Draait de pagina op een Apple-toestel (macOS, iPadOS, iOS)? */
export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * true op een Mac. Tijdens server-rendering en de eerste render altijd false,
 * zodat de HTML van server en browser gelijk is; daarna past het zich aan.
 */
export function useIsMac(): boolean {
  const [mac, setMac] = React.useState(false);
  React.useEffect(() => setMac(isMacPlatform()), []);
  return mac;
}

const TOETSEN_MAC: Record<string, string> = { mod: "⌘", cmd: "⌘", ctrl: "⌃", alt: "⌥", option: "⌥", shift: "⇧", enter: "↵" };
const TOETSEN_PC: Record<string, string> = { mod: "Ctrl", cmd: "Ctrl", ctrl: "Ctrl", alt: "Alt", option: "Alt", shift: "Shift", enter: "Enter" };

/** Zet een toetsnaam ("mod", "alt", "shift" …) om naar het label van dit platform. */
export function toetsLabel(toets: string, mac: boolean): string {
  return (mac ? TOETSEN_MAC : TOETSEN_PC)[toets.toLowerCase()] ?? toets;
}

/**
 * Een sneltoets als tekst ("Ctrl K", "⌘K", "mod+K") voor dit platform:
 * "⌘K" op een Mac, "Ctrl K" elders.
 */
export function sneltoetsLabel(sneltoets: string, mac: boolean): string {
  const toets = sneltoets.replace(/^(?:mod|cmd|ctrl|⌘|control)\s*\+?\s*/i, "");
  if (toets === sneltoets) return sneltoets;
  return mac ? `⌘${toets.toUpperCase()}` : `Ctrl ${toets.toUpperCase()}`;
}
