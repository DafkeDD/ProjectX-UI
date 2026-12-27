"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { ConfettiBurst } from "./confetti";

export interface LeaveHoliday {
  /** Datum als "JJJJ-MM-DD". */
  date: string;
  label: string;
}

export interface LeaveRange {
  start: string;
  end: string;
}

export interface LeavePlannerTexts {
  leaveDays: (n: number) => string;
  daysAway: (n: number) => string;
  summary: (away: number, from: string, to: string, leave: number) => string;
  empty: string;
  balance: (left: number) => string;
  over: string;
  book: string;
  booked: string;
  prev: string;
  next: string;
  clear: string;
}

const STANDAARD: LeavePlannerTexts = {
  leaveDays: (n) => (n === 1 ? "verlofdag" : "verlofdagen"),
  daysAway: (n) => `${n} ${n === 1 ? "dag" : "dagen"} weg`,
  summary: (a, f, t, l) => `${a} ${a === 1 ? "dag" : "dagen"} weg · ${f} t/m ${t}, voor ${l} ${l === 1 ? "verlofdag" : "verlofdagen"}`,
  empty: "Sleep over de kalender om je verlof te kiezen.",
  balance: (n) => `Nog ${n} over dit jaar`,
  over: "Meer dan je saldo",
  book: "Boeken",
  booked: "Geboekt",
  prev: "Vorige maand",
  next: "Volgende maand",
  clear: "Wissen",
};

export interface LeavePlannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  range?: LeaveRange | null;
  defaultRange?: LeaveRange | null;
  onRangeChange?: (range: LeaveRange | null) => void;
  /** Feest- en sluitingsdagen: tellen niet als verlofdag. */
  holidays?: LeaveHoliday[];
  /** Weekdagen die niet tellen (0 = zondag). Standaard za en zo. */
  offDays?: number[];
  /** Verlofdagen die je nog hebt. */
  balance?: number;
  /** Boeken; mag een Promise geven. Laat weg om geen knop te tonen. */
  onBook?: (range: LeaveRange, leaveDays: number) => void | Promise<void>;
  locale?: string;
  weekStartsOn?: 0 | 1;
  /** Aantal maanden naast elkaar (1 of 2); handig voor verlof over een maandgrens. */
  months?: 1 | 2;
  texts?: Partial<LeavePlannerTexts>;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const uitIso = (s: string) => { const [j, m, d] = s.split("-").map(Number); return new Date(j, m - 1, d); };

/** Telt de dagen weg en de verlofdagen (zonder weekend en feestdagen) in een periode. */
export function countLeave(range: LeaveRange, holidays: LeaveHoliday[] = [], offDays: number[] = [0, 6]) {
  const vrij = new Set(holidays.map((h) => h.date));
  let a = uitIso(range.start), b = uitIso(range.end);
  if (a > b) [a, b] = [b, a];
  let weg = 0, verlof = 0;
  for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) {
    weg++;
    if (!offDays.includes(d.getDay()) && !vrij.has(iso(d))) verlof++;
  }
  return { away: weg, leave: verlof };
}

/**
 * LeavePlanner — verlofplanner: sleep over een maandkalender om een periode te kiezen. De
 * grote teller toont hoeveel verlofdagen het kost; weekends en feestdagen tellen niet mee,
 * zodat je ziet hoe je met weinig dagen lang weg kunt.
 */
export const LeavePlanner = React.forwardRef<HTMLDivElement, LeavePlannerProps>(function LeavePlanner(
  { month, defaultMonth, onMonthChange, range, defaultRange = null, onRangeChange, holidays = [], offDays = [0, 6], balance, onBook, locale = "nl-BE", weekStartsOn = 1, months = 1, texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const [eigenMaand, setEigenMaand] = React.useState(() => {
    const d = defaultMonth ?? (defaultRange ? uitIso(defaultRange.start) : new Date());
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const m = month ? new Date(month.getFullYear(), month.getMonth(), 1) : eigenMaand;
  const [eigenRange, setEigenRange] = React.useState<LeaveRange | null>(defaultRange);
  const r = range === undefined ? eigenRange : range;
  const [sleep, setSleep] = React.useState<string | null>(null);
  const [geboekt, setGeboekt] = React.useState(false);
  const [boem, setBoem] = React.useState(0);

  const zetMaand = (d: Date) => {
    if (!month) setEigenMaand(d);
    onMonthChange?.(d);
  };
  const zetRange = (nr: LeaveRange | null) => {
    if (range === undefined) setEigenRange(nr);
    onRangeChange?.(nr);
    setGeboekt(false);
  };
  const genormaliseerd = r ? (r.start <= r.end ? r : { start: r.end, end: r.start }) : null;
  const telling = genormaliseerd ? countLeave(genormaliseerd, holidays, offDays) : { away: 0, leave: 0 };
  const feest = new Map(holidays.map((h) => [h.date, h.label]));
  const vandaag = iso(new Date());

  const weekdagen = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(2024, 0, 7 + weekStartsOn + i)));
  const fmt = (s: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(uitIso(s));
  const maandNaam = (d: Date) => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(d);
  const maanden = Array.from({ length: months }, (_, i) => new Date(m.getFullYear(), m.getMonth() + i, 1));
  const laatsteMaand = maanden[maanden.length - 1];
  const teVeel = balance !== undefined && telling.leave > balance;

  React.useEffect(() => {
    if (!sleep) return;
    const los = () => setSleep(null);
    window.addEventListener("pointerup", los);
    return () => window.removeEventListener("pointerup", los);
  }, [sleep]);

  return (
    <div ref={ref} className={cn("ui-leave grid gap-[14px] w-full max-w-[380px] p-[20px] rounded-xl border border-solid border-border bg-surface text-text select-none [-webkit-user-select:none] data-[months=2]:max-w-[720px]", className)} data-months={months} data-booked={geboekt ? "" : undefined} {...rest}>
      <div className="flex items-center gap-[16px]">
        <div className="grid place-items-center [align-content:center] w-[96px] h-[96px] flex-none rounded-full bg-accent-tint text-accent" aria-live="polite">
          <span key={telling.leave} className="text-[38px] font-[800] leading-[1] tabular-nums [animation:lui-leave-tel_.3s_var(--ease-pop)] motion-reduce:[animation:none]">{telling.leave}</span>
          <span className="text-[11.5px] font-semibold text-text-2">{t.leaveDays(telling.leave)}</span>
        </div>
        <div className="grid gap-[4px] min-w-0 [&_strong]:text-[18px] [&_span]:text-[13px] [&_span]:text-text-3 [&_span[data-over]]:text-red [&_span[data-over]]:font-semibold">
          <strong>{genormaliseerd ? t.daysAway(telling.away) : "\u00a0"}</strong>
          <span data-over={teVeel ? "" : undefined}>{teVeel ? t.over : balance !== undefined ? t.balance(Math.max(0, balance - telling.leave)) : ""}</span>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,_minmax(260px,_1fr))] gap-y-[14px] gap-x-[24px]">
        {maanden.map((mm, mi) => {
          const verschuif = (mm.getDay() - weekStartsOn + 7) % 7;
          const dagenInMaand = new Date(mm.getFullYear(), mm.getMonth() + 1, 0).getDate();
          const vakjes: (Date | null)[] = [...Array(verschuif).fill(null), ...Array.from({ length: dagenInMaand }, (_, i) => new Date(mm.getFullYear(), mm.getMonth(), i + 1))];
          while (vakjes.length % 7) vakjes.push(null);
          return (
            <div key={mi} className="grid gap-[10px] [align-content:start]">
              <div className="flex items-center justify-between">
                {mi === 0 ? (
                  <button type="button" className="grid place-items-center w-[30px] h-[30px] rounded-sm border border-solid border-border bg-surface text-text-2 cursor-pointer hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={t.prev} onClick={() => zetMaand(new Date(m.getFullYear(), m.getMonth() - 1, 1))}><Icon name="chevronLeft" size={16} /></button>
                ) : <span />}
                <span className="font-bold [text-transform:capitalize]">{maandNaam(mm)}</span>
                {mi === maanden.length - 1 ? (
                  <button type="button" className="grid place-items-center w-[30px] h-[30px] rounded-sm border border-solid border-border bg-surface text-text-2 cursor-pointer hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" aria-label={t.next} onClick={() => zetMaand(new Date(m.getFullYear(), m.getMonth() + 1, 1))}><Icon name="chevronRight" size={16} /></button>
                ) : <span />}
              </div>
              <div className="grid gap-[3px] [touch-action:none]" role="grid" aria-label={maandNaam(mm)}>
                <div role="row" className="grid grid-cols-[repeat(7,_1fr)] [&>span]:grid">
                  {weekdagen.map((w, i) => <span key={i} role="columnheader" className="p-[2px_0_6px] text-center text-[11.5px] font-semibold text-text-3 uppercase">{w}</span>)}
                </div>
                {Array.from({ length: vakjes.length / 7 }, (_, rij) => (
                  <div role="row" className="grid grid-cols-[repeat(7,_1fr)] [&>span]:grid" key={rij}>
                    {vakjes.slice(rij * 7, rij * 7 + 7).map((d, i) => {
                      if (!d) return <span key={i} role="gridcell" className="" />;
                      const s = iso(d);
                      const inRange = !!genormaliseerd && s >= genormaliseerd.start && s <= genormaliseerd.end;
                      const vrij = offDays.includes(d.getDay()) || feest.has(s);
                      const label = feest.get(s);
                      return (
                        <span key={i} role="gridcell" aria-selected={inRange}>
                          <button
                            type="button"
                            className="focus-visible:outline-none focus-visible:shadow-ring relative h-[38px] border-0 p-0 bg-transparent text-text text-[13.5px] font-semibold tabular-nums cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-2 hover:rounded-sm data-[off]:text-text-3 data-[off]:font-medium data-[today]:after:content-[''] data-[today]:after:absolute data-[today]:after:left-[50%] data-[today]:after:bottom-[5px] data-[today]:after:w-[4px] data-[today]:after:h-[4px] data-[today]:after:ml-[-2px] data-[today]:after:rounded-full data-[today]:after:bg-current data-[in]:bg-accent-tint data-[in]:text-accent-active data-[in]:rounded-none [&[data-in][data-off]]:bg-accent-tint [&[data-in][data-off]]:text-text-3 data-[start]:bg-accent data-[start]:text-accent-fg data-[end]:bg-accent data-[end]:text-accent-fg data-[start]:rounded-[var(--r-sm)_0_0_var(--r-sm)] data-[end]:rounded-[0_var(--r-sm)_var(--r-sm)_0] [&[data-start][data-end]]:rounded-sm"
                            data-off={vrij ? "" : undefined}
                            data-holiday={label ? "" : undefined}
                            data-in={inRange ? "" : undefined}
                            data-start={genormaliseerd?.start === s ? "" : undefined}
                            data-end={genormaliseerd?.end === s ? "" : undefined}
                            data-today={s === vandaag ? "" : undefined}
                            aria-label={new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(d) + (label ? `, ${label}` : "")}
                            title={label}
                            onPointerDown={(e) => {
                              if (e.button !== 0) return;
                              e.preventDefault();
                              setSleep(s);
                              zetRange({ start: s, end: s });
                            }}
                            onPointerEnter={() => { if (sleep) zetRange({ start: sleep, end: s }); }}
                            onClick={(e) => {
                              if (e.detail !== 0) return; // muis/aanraking deed het al via pointerdown
                              if (!r || r.start !== r.end) zetRange({ start: s, end: s });
                              else zetRange({ start: r.start, end: s });
                            }}
                          >
                            {d.getDate()}
                            {label ? <i className="absolute right-[6px] top-[6px] w-[5px] h-[5px] rounded-full bg-amber" aria-hidden="true" /> : null}
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="m-0 text-[13px] text-text-2">
        {genormaliseerd ? t.summary(telling.away, fmt(genormaliseerd.start), fmt(genormaliseerd.end), telling.leave) : t.empty}
      </p>
      {holidays.length ? (
        <ul className="flex flex-wrap gap-y-[6px] gap-x-[14px] m-0 p-0 list-none text-[12px] text-text-3 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-[6px] [&_i]:w-[6px] [&_i]:h-[6px] [&_i]:rounded-full [&_i]:bg-amber">
          {holidays.filter((h) => { const d = uitIso(h.date); return d >= m && d < new Date(laatsteMaand.getFullYear(), laatsteMaand.getMonth() + 1, 1); }).map((h) => (
            <li key={h.date}><i aria-hidden="true" />{fmt(h.date)} · {h.label}</li>
          ))}
        </ul>
      ) : null}

      {onBook ? (
        <div className="flex gap-[8px]">
          {genormaliseerd && !geboekt ? <button type="button" className="focus-visible:outline-none focus-visible:shadow-ring h-[42px] py-0 px-[14px] rounded-md border border-solid border-border bg-surface text-text-2 text-[14px] font-semibold cursor-pointer hover:bg-surface-2" onClick={() => zetRange(null)}>{t.clear}</button> : null}
          <button
            type="button"
            className="focus-visible:outline-none focus-visible:shadow-ring relative flex-1 inline-flex items-center justify-center gap-[6px] h-[42px] rounded-md border-0 bg-accent text-accent-fg text-[14px] font-bold cursor-pointer [transition:background_var(--dur),_opacity_var(--dur)] [&:hover:not(:disabled)]:bg-accent-hover disabled:opacity-[.45] disabled:cursor-default [.ui-leave[data-booked]_&]:bg-green [.ui-leave[data-booked]_&]:opacity-[1]"
            disabled={!genormaliseerd || teVeel || geboekt || telling.leave === 0}
            onClick={async () => {
              if (!genormaliseerd) return;
              await onBook(genormaliseerd, telling.leave);
              setGeboekt(true);
              setBoem((n) => n + 1);
            }}
          >
            {geboekt ? <><Icon name="check" size={16} /> {t.booked}</> : t.book}
            {boem ? <ConfettiBurst key={boem} count={18} spread={60} /> : null}
          </button>
        </div>
      ) : null}
    </div>
  );
});
