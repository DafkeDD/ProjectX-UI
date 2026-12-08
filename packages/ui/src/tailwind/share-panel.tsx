"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface SharePerson {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

export interface ShareMember extends SharePerson {
  role: string;
}

export interface ShareRole {
  value: string;
  label: string;
}

export interface SharePanelTexts {
  title: string;
  placeholder: string;
  share: string;
  sharedWith: string;
  anyone: string;
  copy: string;
  copied: string;
  remove: string;
  roleOf: string;
  noAccess: string;
}

export interface SharePanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Wie er al toegang heeft. */
  members: ShareMember[];
  onMembersChange: (members: ShareMember[]) => void;
  /** Wie je kunt uitnodigen (wordt gefilterd tijdens het typen). */
  people?: SharePerson[];
  roles?: ShareRole[];
  /** Rol die een nieuwe persoon krijgt. */
  defaultRole?: string;
  /** Deellink en wat iedereen met de link mag. */
  link?: string;
  linkRole?: string;
  onLinkRoleChange?: (role: string) => void;
  texts?: Partial<SharePanelTexts>;
}

const NL: SharePanelTexts = {
  title: "Delen met je team",
  placeholder: "Naam of e-mailadres",
  share: "Delen",
  sharedWith: "Gedeeld met",
  anyone: "Iedereen met de link",
  copy: "Kopiëren",
  copied: "Gekopieerd",
  remove: "Verwijderen",
  roleOf: "Rol van {name}",
  noAccess: "Geen toegang",
};

const ROLLEN: ShareRole[] = [
  { value: "read", label: "Lezen" },
  { value: "write", label: "Lezen en schrijven" },
  { value: "owner", label: "Eigenaar" },
];

const initialen = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

function Persoon({ p }: { p: SharePerson }) {
  return (
    <span className="flex-none grid place-items-center w-[28px] h-[28px] rounded-full overflow-hidden bg-accent-tint text-accent-active text-[11px] font-[750] [&_img]:w-full [&_img]:h-full [&_img]:object-cover" aria-hidden="true">
      {p.avatar ? <img src={p.avatar} alt="" /> : initialen(p.name)}
    </span>
  );
}

/**
 * SharePanel — deel iets met collega's: zoek en voeg mensen toe, kies per persoon een rol,
 * en kopieer een deellink. Zet hem in een Dialog of Popover, of gewoon op de pagina.
 */
export const SharePanel = React.forwardRef<HTMLDivElement, SharePanelProps>(function SharePanel(
  {
    members, onMembersChange, people = [], roles = ROLLEN, defaultRole = roles[0]?.value ?? "read",
    link, linkRole = "none", onLinkRoleChange, texts, className, ...rest
  },
  ref
) {
  const t = { ...NL, ...texts };
  const [zoek, setZoek] = React.useState("");
  const [actief, setActief] = React.useState(0);
  const [gekopieerd, setGekopieerd] = React.useState(false);
  const id = React.useId();
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const al = new Set(members.map((m) => m.id));
  const q = zoek.trim().toLowerCase();
  const voorstellen = q ? people.filter((p) => !al.has(p.id) && (p.name.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q))).slice(0, 5) : [];

  const voegToe = (p: SharePerson) => {
    onMembersChange([...members, { ...p, role: defaultRole }]);
    setZoek("");
    setActief(0);
  };

  return (
    <div ref={ref} className={cn("grid gap-[12px] w-full max-w-[440px] text-text text-sm", className)} {...rest}>
      <h3 className="m-0 text-[15px] font-bold" id={`${id}-titel`}>
        {t.title}
      </h3>
      <div className="flex gap-[8px]">
        <div className="relative flex-1 min-w-0">
          <input
            className="w-full h-[34px] py-0 px-[10px] border border-solid border-border rounded-md bg-surface text-text outline-none [box-sizing:border-box] focus:border-accent focus:shadow-ring"
            value={zoek}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            role="combobox"
            aria-expanded={voorstellen.length > 0}
            aria-controls={`${id}-lijst`}
            aria-activedescendant={voorstellen[actief] ? `${id}-p-${voorstellen[actief].id}` : undefined}
            aria-autocomplete="list"
            onChange={(e) => {
              setZoek(e.target.value);
              setActief(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && voorstellen.length) {
                e.preventDefault();
                setActief((a) => (a + 1) % voorstellen.length);
              } else if (e.key === "ArrowUp" && voorstellen.length) {
                e.preventDefault();
                setActief((a) => (a - 1 + voorstellen.length) % voorstellen.length);
              } else if (e.key === "Enter" && voorstellen[actief]) {
                e.preventDefault();
                voegToe(voorstellen[actief]);
              } else if (e.key === "Escape" && zoek) {
                e.preventDefault();
                setZoek("");
              }
            }}
          />
          {voorstellen.length > 0 && (
            <ul className="absolute top-[calc(100%_+_4px)] left-0 right-0 z-[10] m-0 p-[4px] list-none border border-solid border-border rounded-md bg-surface shadow-md [animation:lui-share-in_.16s_var(--ease-out)] [&_li]:flex [&_li]:items-center [&_li]:gap-[8px] [&_li]:py-[6px] [&_li]:px-[8px] [&_li]:rounded-sm [&_li]:cursor-pointer [&_li[aria-selected='true']]:bg-surface-2 [&_small]:ml-auto [&_small]:text-text-3 motion-reduce:[animation:none]" role="listbox" id={`${id}-lijst`} aria-label={t.placeholder}>
              {voorstellen.map((p, i) => (
                <li
                  key={p.id}
                  id={`${id}-p-${p.id}`}
                  role="option"
                  aria-selected={i === actief}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => voegToe(p)}
                  onMouseEnter={() => setActief(i)}
                >
                  <Persoon p={p} />
                  <span>{p.name}</span>
                  {p.email && <small>{p.email}</small>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="button" className="flex-none inline-flex items-center gap-[6px] h-[34px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text font-[650] cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover data-[done]:bg-green data-[done]:border-green disabled:opacity-[.5] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring" data-primary="" disabled={!voorstellen[actief]} onClick={() => voorstellen[actief] && voegToe(voorstellen[actief])}>
          <Icon name="share" size={14} />
          {t.share}
        </button>
      </div>

      {members.length > 0 && (
        <>
          <p className="m-[4px_0_0] text-[12px] font-semibold text-text-3">{t.sharedWith}</p>
          <ul className="list-none m-0 p-0 grid gap-[4px]">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-[10px] py-[4px] px-0 [animation:lui-share-in_.25s_var(--ease-out)] motion-reduce:[animation:none]">
                <Persoon p={m} />
                <span className="flex-1 min-w-0 font-semibold overflow-hidden text-ellipsis whitespace-nowrap">{m.name}</span>
                <select
                  className="focus-visible:outline-none focus-visible:shadow-ring h-[28px] py-0 px-[6px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[12.5px] cursor-pointer"
                  aria-label={t.roleOf.replace("{name}", m.name)}
                  value={m.role}
                  onChange={(e) => onMembersChange(members.map((x) => (x.id === m.id ? { ...x, role: e.target.value } : x)))}
                >
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="focus-visible:outline-none focus-visible:shadow-ring grid place-items-center w-[26px] h-[26px] p-0 border-0 rounded-sm bg-transparent text-text-3 cursor-pointer hover:bg-surface-2 hover:text-red"
                  aria-label={`${t.remove}: ${m.name}`}
                  onClick={() => onMembersChange(members.filter((x) => x.id !== m.id))}
                >
                  <Icon name="x" size={13} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {link && (
        <div className="grid gap-[8px] mt-[4px] p-[12px] rounded-lg bg-surface-2">
          <div className="flex items-center gap-[8px] text-text-2">
            <Icon name="globe" size={15} />
            <span>{t.anyone}</span>
            <select className="focus-visible:outline-none focus-visible:shadow-ring h-[28px] py-0 px-[6px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[12.5px] cursor-pointer" aria-label={t.anyone} value={linkRole} onChange={(e) => onLinkRoleChange?.(e.target.value)}>
              <option value="none">{t.noAccess}</option>
              {roles.filter((r) => r.value !== "owner").map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-[8px] text-text-2">
            <input className="w-full h-[34px] py-0 px-[10px] border border-solid border-border rounded-md bg-surface outline-none [box-sizing:border-box] focus:border-accent focus:shadow-ring flex-1 text-[12.5px] text-text-2" readOnly value={link} aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
            <button
              type="button"
              className="flex-none inline-flex items-center gap-[6px] h-[34px] py-0 px-[12px] border border-solid border-border rounded-md bg-surface text-text font-[650] cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] data-[primary]:border-accent data-[primary]:bg-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover data-[done]:bg-green data-[done]:border-green disabled:opacity-[.5] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring"
              data-primary=""
              data-done={gekopieerd ? "" : undefined}
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(link);
                } catch {
                  /* geen klembord: de knop toont toch de bevestiging */
                }
                setGekopieerd(true);
                clearTimeout(timer.current);
                timer.current = setTimeout(() => setGekopieerd(false), 1800);
              }}
            >
              <Icon name={gekopieerd ? "check" : "copy"} size={14} />
              <span aria-live="polite">{gekopieerd ? t.copied : t.copy}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
