"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
    <span className="lui-share-avatar" aria-hidden="true">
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
    <div ref={ref} className={cn("lui-share", className)} {...rest}>
      <h3 className="lui-share-title" id={`${id}-titel`}>
        {t.title}
      </h3>
      <div className="lui-share-invite">
        <div className="lui-share-combo">
          <input
            className="lui-share-input"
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
            <ul className="lui-share-suggest" role="listbox" id={`${id}-lijst`} aria-label={t.placeholder}>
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
        <button type="button" className="lui-share-btn" data-primary="" disabled={!voorstellen[actief]} onClick={() => voorstellen[actief] && voegToe(voorstellen[actief])}>
          <Icon name="share" size={14} />
          {t.share}
        </button>
      </div>

      {members.length > 0 && (
        <>
          <p className="lui-share-sub">{t.sharedWith}</p>
          <ul className="lui-share-members">
            {members.map((m) => (
              <li key={m.id} className="lui-share-member">
                <Persoon p={m} />
                <span className="lui-share-name">{m.name}</span>
                <select
                  className="lui-share-select"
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
                  className="lui-share-remove"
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
        <div className="lui-share-link">
          <div className="lui-share-link-row">
            <Icon name="globe" size={15} />
            <span>{t.anyone}</span>
            <select className="lui-share-select" aria-label={t.anyone} value={linkRole} onChange={(e) => onLinkRoleChange?.(e.target.value)}>
              <option value="none">{t.noAccess}</option>
              {roles.filter((r) => r.value !== "owner").map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="lui-share-link-row">
            <input className="lui-share-input lui-share-url" readOnly value={link} aria-label="Link" onFocus={(e) => e.currentTarget.select()} />
            <button
              type="button"
              className="lui-share-btn"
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
