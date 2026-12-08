"use client";
import * as React from "react";
import { cn } from "../lib/cn";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface ProfileCardStat {
  label: string;
  value: React.ReactNode;
}

export interface ProfileCardTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface ProfileCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "about"> {
  name: string;
  handle?: string;
  /** Foto-URL; zonder foto komen de initialen. */
  avatar?: string;
  verified?: boolean;
  /** Banner bovenaan: een afbeelding-URL of eigen inhoud. Standaard een effen vlak. */
  cover?: string | React.ReactNode;
  stats?: ProfileCardStat[];
  about?: React.ReactNode;
  location?: React.ReactNode;
  /** Kleine links of iconen onder de tekst. */
  links?: React.ReactNode;
  tabs?: ProfileCardTab[];
  defaultTab?: string;
  /** Knop onderaan, bv. "Afspraak maken". */
  action?: React.ReactNode;
  following?: boolean;
  defaultFollowing?: boolean;
  onFollowingChange?: (following: boolean) => void;
  /** Laat de volgknop weg. */
  hideFollow?: boolean;
  texts?: Partial<{ follow: string; following: string; about: string; verified: string }>;
}

const initialen = (naam: string) =>
  naam
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/**
 * ProfileCard — profielkaart met banner, foto, volgknop, cijfers, info en tabjes.
 * Effen banner en kleuren, geen verloop.
 */
export const ProfileCard = React.forwardRef<HTMLElement, ProfileCardProps>(function ProfileCard(
  {
    name, handle, avatar, verified, cover, stats = [], about, location, links, tabs = [], defaultTab, action,
    following, defaultFollowing = false, onFollowingChange, hideFollow, texts, className, ...rest
  },
  ref
) {
  const t = { follow: "Volgen", following: "Volgend", about: "Over", verified: "Geverifieerd", ...texts };
  const [volgt, setVolgt] = useControllableState<boolean>({ value: following, defaultValue: defaultFollowing, onChange: onFollowingChange });
  const [tab, setTab] = React.useState(defaultTab ?? tabs[0]?.id);
  const id = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const actief = tabs.find((x) => x.id === tab) ?? tabs[0];

  return (
    <article ref={ref} className={cn("lui-profile", className)} aria-label={name} {...rest}>
      <div className="lui-profile-cover" aria-hidden={typeof cover === "string" || !cover ? true : undefined}>
        {typeof cover === "string" ? <img src={cover} alt="" /> : cover}
      </div>
      <div className="lui-profile-head">
        <span className="lui-profile-avatar">
          {avatar ? <img src={avatar} alt="" /> : <span>{initialen(name)}</span>}
          {verified && (
            <span className="lui-profile-verified" title={t.verified}>
              <Icon name="check" size={10} />
              <span className="lui-sr-only">{t.verified}</span>
            </span>
          )}
        </span>
        <div className="lui-profile-names">
          <div className="lui-profile-name-row">
            <h3 className="lui-profile-name">{name}</h3>
            {!hideFollow && (
              <button type="button" className="lui-profile-follow" aria-pressed={volgt} onClick={() => setVolgt(!volgt)}>
                <Icon name={volgt ? "check" : "plus"} size={12} />
                {volgt ? t.following : t.follow}
              </button>
            )}
          </div>
          {handle && <p className="lui-profile-handle">{handle}</p>}
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="lui-profile-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {about && (
        <div className="lui-profile-about">
          <h4>{t.about}</h4>
          <div>{about}</div>
        </div>
      )}

      {(links || location) && (
        <div className="lui-profile-meta">
          <span className="lui-profile-links">{links}</span>
          {location && (
            <span className="lui-profile-location">
              <Icon name="mapPin" size={13} />
              {location}
            </span>
          )}
        </div>
      )}

      {tabs.length > 0 && actief && (
        <div className="lui-profile-tabs">
          <div role="tablist" aria-label={name} className="lui-profile-tablist">
            {tabs.map((x, i) => (
              <button
                key={x.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${x.id}`}
                aria-selected={x.id === actief.id}
                aria-controls={`${id}-panel`}
                tabIndex={x.id === actief.id ? 0 : -1}
                className="lui-profile-tab"
                onClick={() => setTab(x.id)}
                onKeyDown={(event) => {
                  const stap = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
                  if (!stap) return;
                  event.preventDefault();
                  const j = (i + stap + tabs.length) % tabs.length;
                  setTab(tabs[j].id);
                  tabRefs.current[j]?.focus();
                }}
              >
                {x.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${actief.id}`} className="lui-profile-panel" key={actief.id}>
            {actief.content}
          </div>
        </div>
      )}

      {action && <div className="lui-profile-action">{action}</div>}
    </article>
  );
});
