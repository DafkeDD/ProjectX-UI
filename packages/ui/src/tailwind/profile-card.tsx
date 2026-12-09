"use client";
import * as React from "react";
import { cn } from "./tw";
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
    <article ref={ref} className={cn("flex flex-col gap-[14px] w-full max-w-[380px] p-[0_18px_18px] border border-solid border-border rounded-xl bg-surface text-text overflow-hidden", className)} aria-label={name} {...rest}>
      <div className="h-[96px] my-0 mx-[-18px] [background:var(--accent-tint-2,_var(--accent-tint))] [&_img]:w-full [&_img]:h-full [&_img]:object-cover [&_img]:block" aria-hidden={typeof cover === "string" || !cover ? true : undefined}>
        {typeof cover === "string" ? <img src={cover} alt="" /> : cover}
      </div>
      <div className="flex items-end gap-[12px] mt-[-42px]">
        <span className="relative flex-none grid place-items-center w-[76px] h-[76px] rounded-full border-[4px] border-solid border-surface bg-accent text-accent-fg text-[24px] font-[800] [&_img]:w-full [&_img]:h-full [&_img]:rounded-[inherit] [&_img]:object-cover">
          {avatar ? <img src={avatar} alt="" /> : <span>{initialen(name)}</span>}
          {verified && (
            <span className="absolute right-0 bottom-[2px] grid place-items-center w-[20px] h-[20px] rounded-full bg-green text-accent-fg border-[2px] border-solid border-surface" title={t.verified}>
              <Icon name="check" size={10} />
              <span className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0">{t.verified}</span>
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1 pb-[2px]">
          <div className="flex items-center gap-[8px] flex-wrap">
            <h3 className="m-0 text-[17px] font-[750] leading-[1.2]">{name}</h3>
            {!hideFollow && (
              <button type="button" className="inline-flex items-center gap-[4px] h-[24px] py-0 px-[10px] border border-solid border-accent rounded-full bg-accent text-accent-fg text-[12px] font-bold cursor-pointer [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease),_transform_var(--dur-fast)_var(--ease-pop)] aria-pressed:bg-transparent aria-pressed:text-accent-active active:[transform:scale(.94)] focus-visible:outline-none focus-visible:shadow-ring motion-reduce:[transition:none]" aria-pressed={volgt} onClick={() => setVolgt(!volgt)}>
                <Icon name={volgt ? "check" : "plus"} size={12} />
                {volgt ? t.following : t.follow}
              </button>
            )}
          </div>
          {handle && <p className="m-[2px_0_0] text-[13px] text-text-3">{handle}</p>}
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="grid grid-cols-[repeat(auto-fit,_minmax(60px,_1fr))] gap-[8px] m-0 [&_div]:flex [&_div]:flex-col-reverse [&_div]:gap-[2px] [&_dt]:text-[11.5px] [&_dt]:text-text-3 [&_dd]:m-0 [&_dd]:text-[16px] [&_dd]:font-[750] [&_dd]:tabular-nums">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {about && (
        <div className="[&_h4]:m-[0_0_4px] [&_h4]:text-[13px] [&_h4]:font-bold [&_div]:text-[13px] [&_div]:leading-[1.5] [&_div]:text-text-2">
          <h4>{t.about}</h4>
          <div>{about}</div>
        </div>
      )}

      {(links || location) && (
        <div className="flex items-center justify-between gap-[10px] text-[12.5px] text-text-3">
          <span className="inline-flex gap-[10px]">{links}</span>
          {location && (
            <span className="inline-flex items-center gap-[4px]">
              <Icon name="mapPin" size={13} />
              {location}
            </span>
          )}
        </div>
      )}

      {tabs.length > 0 && actief && (
        <div className="">
          <div role="tablist" aria-label={name} className="flex gap-[4px] p-[3px] rounded-full bg-surface-2">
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
                className="focus-visible:outline-none focus-visible:shadow-ring flex-1 h-[30px] border-0 rounded-full bg-transparent text-text-2 text-[13px] font-semibold cursor-pointer [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] aria-selected:bg-surface aria-selected:text-text aria-selected:shadow-xs"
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
          <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${actief.id}`} className="pt-[10px] text-[13px] [animation:lui-profile-in_.3s_var(--ease-out)] motion-reduce:[animation:none]" key={actief.id}>
            {actief.content}
          </div>
        </div>
      )}

      {action && <div className="[&>*]:w-full">{action}</div>}
    </article>
  );
});
