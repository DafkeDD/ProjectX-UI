"use client";
import * as React from "react";
import { cn } from "./tw";
import { sharedContext } from "../lib/shared-context";
import { Portal } from "../lib/portal";
import { Icon, type IconName } from "../icons/icon";


/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */
const KLASSEN_TOASTER: Record<string, string> = {
  "bottom-right": "bottom-[24px] right-[24px] max-[560px]:bottom-[12px]",
  "bottom-left": "bottom-[24px] left-[24px] max-[560px]:bottom-[12px]",
  "top-right": "top-[24px] right-[24px] flex-col-reverse max-[560px]:top-[12px]",
  "top-left": "top-[24px] left-[24px] flex-col-reverse max-[560px]:top-[12px]",
  "bottom-center": "bottom-[24px] left-[50%] [transform:translateX(-50%)] max-[560px]:bottom-[12px]",
  "top-center": "top-[24px] left-[50%] [transform:translateX(-50%)] flex-col-reverse max-[560px]:top-[12px]",
};

const KLASSEN_TOAST_2: Record<string, string> = {
  "icon": "[animation:lui-toast-icon_.5s_var(--ease-pop)_.08s_both] grid place-items-center flex-none w-[26px] h-[26px] rounded-[7px] text-[color:var(--lui-toast-color)] bg-[color:color-mix(in_srgb,_var(--lui-toast-color)_14%,_transparent)] [.ui-toast[data-loading]_&]:[&_svg]:[animation:lui-toast-spin_.9s_linear_infinite] motion-reduce:[.ui-toast[data-loading]_&]:[&_svg]:[animation-duration:2.4s]",
  "timer": "absolute left-0 right-0 bottom-0 h-[2px] bg-[color:var(--lui-toast-color)] opacity-[.55] [transform-origin:left] [animation:lui-toast-timer_var(--lui-toast-life,_4s)_linear_both] [.ui-toast-neutral_&]:bg-text-3 [.ui-toast-neutral_&]:opacity-[.35] [.ui-toaster:hover_&]:[animation-play-state:paused] [.ui-toaster:focus-within_&]:[animation-play-state:paused]",
  "accent": "[--lui-toast-color:var(--accent)]",
  "green": "[--lui-toast-color:var(--green)]",
  "amber": "[--lui-toast-color:var(--amber)]",
  "red": "[--lui-toast-color:var(--red)]",
  "blue": "[--lui-toast-color:var(--blue)]",
  "body": "flex-1 min-w-0 flex flex-col gap-[2px] pt-[2px]",
  "title": "text-[13.5px] font-semibold text-text leading-[1.35]",
  "description": "text-sm text-text-2 leading-[1.45]",
  "action": "flex-none self-center border-0 bg-transparent text-accent text-[13px] font-[650] cursor-pointer py-[4px] px-[6px] rounded-xs hover:bg-accent-tint hover:outline-none focus-visible:bg-accent-tint focus-visible:outline-none",
  "close": "flex-none grid place-items-center w-[22px] h-[22px] border-0 bg-transparent text-text-3 rounded-xs cursor-pointer hover:bg-surface-3 hover:text-text hover:outline-none focus-visible:bg-surface-3 focus-visible:text-text focus-visible:outline-none",
  "neutral": "ui-toast-neutral",
};

export type ToastTone = "neutral" | "accent" | "green" | "amber" | "red" | "blue";

export interface ToastOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: ToastTone;
  /** Duur in ms; 0 blijft staan tot de gebruiker sluit. */
  duration?: number;
  icon?: React.ReactNode;
  action?: { label: string; onClick: () => void };
  /** Toont een draaiend rondje en blijft staan tot je hem bijwerkt (zie toast.loading en toast.promise). */
  loading?: boolean;
}

export interface ToastItem extends ToastOptions {
  id: string;
  /** Staat op de uitgaande animatie te wachten voor hij uit de lijst gaat. */
  leaving?: boolean;
  /** Levensduur in ms (0 = blijft staan); stuurt het tijdsbalkje aan. */
  life?: number;
  /** Telt op bij elke update, zodat het tijdsbalkje opnieuw begint. */
  versie?: number;
}

interface ToastContextValue {
  toasts: ToastItem[];
  push: (options: ToastOptions) => string;
  update: (id: string, options: Partial<ToastOptions>) => void;
  dismiss: (id: string) => void;
  pause: () => void;
  resume: () => void;
}

interface Klok {
  timer: number;
  start: number;
  remaining: number;
}

const ToastContext = sharedContext<ToastContextValue>("toast");

export interface ToastProviderProps {
  children: React.ReactNode;
  /** Maximum aantal zichtbare meldingen. */
  max?: number;
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | "bottom-center" | "top-center";
  /** Standaardduur in ms. */
  duration?: number;
}

/** ToastProvider — zet dit één keer rond je app. */
export function ToastProvider({
  children,
  max = 4,
  position = "bottom-right",
  duration = 4200,
}: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const timers = React.useRef(new Map<string, number>());
  // Resterende tijd per melding, zodat hover de klok kan pauzeren.
  const klokken = React.useRef(new Map<string, Klok>());
  const gepauzeerd = React.useRef(false);

  const dismiss = React.useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    const klok = klokken.current.get(id);
    if (klok) window.clearTimeout(klok.timer);
    klokken.current.delete(id);

    // Eerst markeren als vertrekkend; pas als de uitgaande animatie klaar is
    // verdwijnt de melding echt uit de lijst.
    setToasts((prev) => prev.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)));
    timers.current.set(
      id,
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
        timers.current.delete(id);
      }, 190)
    );
  }, []);

  const startKlok = React.useCallback(
    (id: string, life: number) => {
      const oud = klokken.current.get(id);
      if (oud) window.clearTimeout(oud.timer);
      klokken.current.delete(id);
      if (life <= 0) return;
      const klok: Klok = { timer: 0, start: Date.now(), remaining: life };
      if (!gepauzeerd.current) klok.timer = window.setTimeout(() => dismiss(id), life);
      klokken.current.set(id, klok);
    },
    [dismiss]
  );

  const push = React.useCallback(
    (options: ToastOptions) => {
      const id = `lui-toast-${Math.random().toString(36).slice(2, 10)}`;
      const life = options.loading ? 0 : options.duration ?? duration;
      setToasts((prev) => [...prev, { ...options, id, life, versie: 0 }].slice(-max));
      startKlok(id, life);
      return id;
    },
    [max, duration, startKlok]
  );

  const update = React.useCallback(
    (id: string, options: Partial<ToastOptions>) => {
      const life = options.loading ? 0 : options.duration ?? duration;
      setToasts((prev) =>
        prev.map((toast) => (toast.id === id ? { ...toast, loading: false, ...options, life, versie: (toast.versie ?? 0) + 1 } : toast))
      );
      startKlok(id, life);
    },
    [duration, startKlok]
  );

  const pause = React.useCallback(() => {
    if (gepauzeerd.current) return;
    gepauzeerd.current = true;
    const nu = Date.now();
    klokken.current.forEach((klok) => {
      window.clearTimeout(klok.timer);
      klok.remaining = Math.max(0, klok.remaining - (nu - klok.start));
    });
  }, []);

  const resume = React.useCallback(() => {
    if (!gepauzeerd.current) return;
    gepauzeerd.current = false;
    const nu = Date.now();
    klokken.current.forEach((klok, id) => {
      klok.start = nu;
      klok.timer = window.setTimeout(() => dismiss(id), klok.remaining);
    });
  }, [dismiss]);

  React.useEffect(() => {
    const map = timers.current;
    const klok = klokken.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      klok.forEach((k) => window.clearTimeout(k.timer));
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, push, update, dismiss, pause, resume }}>
      {children}
      <Toaster position={position} />
    </ToastContext.Provider>
  );
}

const TONE_ICON: Record<ToastTone, IconName> = {
  neutral: "info",
  accent: "sparkles",
  green: "checkCircle",
  amber: "alert",
  red: "alertCircle",
  blue: "info",
};

/** Toaster — rendert de stapel meldingen. Wordt door ToastProvider geplaatst. */
export function Toaster({ position = "bottom-right" }: { position?: ToastProviderProps["position"] }) {
  const context = React.useContext(ToastContext);
  if (!context || context.toasts.length === 0) return null;

  return (
    <Portal>
      <div
        className={cn("ui-toaster fixed z-[var(--z-toast)] flex flex-col gap-[10px] pointer-events-none max-w-[min(380px,_calc(100vw_-_24px))] max-[560px]:left-[12px] max-[560px]:right-[12px] max-[560px]:max-w-[none] max-[560px]:[transform:none]", `${KLASSEN_TOASTER[String(position)] ?? ""}`)}
        role="region"
        aria-label="Meldingen"
        onMouseEnter={context.pause}
        onMouseLeave={context.resume}
        onFocus={context.pause}
        onBlur={context.resume}
      >
        {context.toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={() => context.dismiss(toast.id)} />
        ))}
      </div>
    </Portal>
  );
}

/** Eén melding: veegbaar naar opzij, met een tijdsbalkje onderaan. */
function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const tone = toast.tone ?? "neutral";
  const ref = React.useRef<HTMLDivElement>(null);
  const sleep = React.useRef<{ x: number; dx: number; id: number } | null>(null);

  const zet = (dx: number, animeer: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = animeer ? "transform .22s var(--ease-out), opacity .22s var(--ease-out)" : "none";
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 40}deg)` : "";
    el.style.opacity = dx ? String(Math.max(0.2, 1 - Math.abs(dx) / 220)) : "";
  };

  return (
    <div
      ref={ref}
      data-state={toast.leaving ? "closed" : "open"}
      data-loading={toast.loading ? "" : undefined}
      aria-busy={toast.loading || undefined}
      className={cn("ui-toast [--lui-toast-color:var(--text-3)] pointer-events-auto relative flex items-start gap-[11px] min-w-[280px] py-[13px] px-[14px] bg-surface border border-solid border-border rounded-md shadow-lg [animation:lui-toast-in_var(--dur-slow)_var(--ease-pop)_both] overflow-hidden [touch-action:pan-y] select-none max-[560px]:min-w-0 data-[state=closed]:[animation:lui-toast-out_.18s_var(--ease)_both] [&[data-swiped][data-state='closed']]:[animation:lui-toast-fade_.18s_var(--ease)_both] motion-reduce:[animation-duration:.01ms] motion-reduce:data-[state=closed]:[animation-duration:.01ms]", `${KLASSEN_TOAST_2[String(tone)] ?? ""}`)}
      role="status"
      style={toast.life ? ({ "--lui-toast-life": `${toast.life}ms` } as React.CSSProperties) : undefined}
      onPointerDown={(event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
        sleep.current = { x: event.clientX, dx: 0, id: event.pointerId };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const s = sleep.current;
        if (!s || s.id !== event.pointerId) return;
        s.dx = event.clientX - s.x;
        zet(s.dx, false);
      }}
      onPointerUp={() => {
        const s = sleep.current;
        sleep.current = null;
        if (!s) return;
        if (Math.abs(s.dx) > 90) {
          if (ref.current) ref.current.dataset.swiped = "";
          zet(Math.sign(s.dx) * 360, true);
          onDismiss();
        } else {
          zet(0, true);
        }
      }}
      onPointerCancel={() => {
        sleep.current = null;
        zet(0, true);
      }}
    >
      <span className="[animation:lui-toast-icon_.5s_var(--ease-pop)_.08s_both] grid place-items-center flex-none w-[26px] h-[26px] rounded-[7px] text-[color:var(--lui-toast-color)] bg-[color:color-mix(in_srgb,_var(--lui-toast-color)_14%,_transparent)] [.ui-toast[data-loading]_&]:[&_svg]:[animation:lui-toast-spin_.9s_linear_infinite] motion-reduce:[.ui-toast[data-loading]_&]:[&_svg]:[animation-duration:2.4s]">
        {toast.loading ? <Icon name="loader" size={15} /> : toast.icon ?? <Icon name={TONE_ICON[tone]} size={15} />}
      </span>
      <div className="flex-1 min-w-0 flex flex-col gap-[2px] pt-[2px]">
        <div className="text-[13.5px] font-semibold text-text leading-[1.35]">{toast.title}</div>
        {toast.description && <div className="text-sm text-text-2 leading-[1.45]">{toast.description}</div>}
      </div>
      {toast.action && (
        <button
          type="button"
          className="flex-none self-center border-0 bg-transparent text-accent text-[13px] font-[650] cursor-pointer py-[4px] px-[6px] rounded-xs hover:bg-accent-tint hover:outline-none focus-visible:bg-accent-tint focus-visible:outline-none"
          onClick={() => {
            toast.action?.onClick();
            onDismiss();
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button type="button" className="flex-none grid place-items-center w-[22px] h-[22px] border-0 bg-transparent text-text-3 rounded-xs cursor-pointer hover:bg-surface-3 hover:text-text hover:outline-none focus-visible:bg-surface-3 focus-visible:text-text focus-visible:outline-none" aria-label="Sluiten" onClick={onDismiss}>
        <Icon name="x" size={14} />
      </button>
      {toast.life ? <span key={toast.versie} className="absolute left-0 right-0 bottom-0 h-[2px] bg-[color:var(--lui-toast-color)] opacity-[.55] [transform-origin:left] [animation:lui-toast-timer_var(--lui-toast-life,_4s)_linear_both] [.ui-toast-neutral_&]:bg-text-3 [.ui-toast-neutral_&]:opacity-[.35] [.ui-toaster:hover_&]:[animation-play-state:paused] [.ui-toaster:focus-within_&]:[animation-play-state:paused]" aria-hidden="true" /> : null}
    </div>
  );
}

export interface ToastApi {
  (options: ToastOptions): string;
  success: (title: React.ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  error: (title: React.ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  warning: (title: React.ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  info: (title: React.ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  /** Melding met een draaiend rondje; werk hem later bij met update. */
  loading: (title: React.ReactNode, options?: Omit<ToastOptions, "title" | "loading">) => string;
  /** Past een bestaande melding aan (titel, toon, …) en start zijn klok opnieuw. */
  update: (id: string, options: Partial<ToastOptions>) => void;
  /** Toont "bezig", en daarna succes of fout zodra de belofte klaar is. */
  promise: <T>(
    promise: Promise<T>,
    texts: { loading: React.ReactNode; success: React.ReactNode | ((value: T) => React.ReactNode); error: React.ReactNode | ((error: unknown) => React.ReactNode) }
  ) => Promise<T>;
  dismiss: (id: string) => void;
}

/** useToast — meldingen tonen vanuit elk component onder de ToastProvider. */
export function useToast(): ToastApi {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error("useToast() vereist een <ToastProvider> hoger in de boom.");

  return React.useMemo(() => {
    const api = ((options: ToastOptions) => context.push(options)) as ToastApi;
    api.success = (title, options) => context.push({ ...options, title, tone: "green" });
    api.error = (title, options) => context.push({ ...options, title, tone: "red" });
    api.warning = (title, options) => context.push({ ...options, title, tone: "amber" });
    api.info = (title, options) => context.push({ ...options, title, tone: "blue" });
    api.loading = (title, options) => context.push({ ...options, title, loading: true });
    api.update = context.update;
    api.promise = (promise, texts) => {
      const id = context.push({ title: texts.loading, loading: true });
      promise.then(
        (value) => context.update(id, { title: typeof texts.success === "function" ? (texts.success as (v: unknown) => React.ReactNode)(value) : texts.success, tone: "green" }),
        (error) => context.update(id, { title: typeof texts.error === "function" ? (texts.error as (e: unknown) => React.ReactNode)(error) : texts.error, tone: "red" })
      );
      return promise;
    };
    api.dismiss = context.dismiss;
    return api;
  }, [context]);
}
