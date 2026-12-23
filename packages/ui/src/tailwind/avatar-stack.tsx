"use client";
import * as React from "react";
import { cn } from "./tw";
import { Avatar } from "./avatar";

export interface AvatarStackPerson {
  name: string;
  src?: string;
}

export interface AvatarStackTexts {
  /** {n} wordt ingevuld. */
  more: string;
  less: string;
  group: string;
}

export interface AvatarStackProps extends React.HTMLAttributes<HTMLDivElement> {
  people: AvatarStackPerson[];
  /** Aantal avatars in de ingeklapte stapel. */
  max?: number;
  size?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  texts?: Partial<AvatarStackTexts>;
}

const TEKST: AvatarStackTexts = { more: "Toon alle {n} ontvangers", less: "Ontvangers inklappen", group: "Ontvangers" };

/**
 * AvatarStack — overlappende avatars met "+n". Een klik waaiert ze uit tot een rij met
 * namen eronder; nog een klik schuift ze weer samen.
 */
export const AvatarStack = React.forwardRef<HTMLDivElement, AvatarStackProps>(function AvatarStack(
  { people, max = 3, size = 34, expanded, defaultExpanded = false, onExpandedChange, texts, className, style, ...rest },
  ref
) {
  const t = { ...TEKST, ...texts };
  const [eigen, setEigen] = React.useState(defaultExpanded);
  const open = expanded ?? eigen;
  const extra = Math.max(0, people.length - max);
  const id = React.useId();

  const wissel = () => {
    if (expanded === undefined) setEigen(!open);
    onExpandedChange?.(!open);
  };

  return (
    <div
      ref={ref}
      className={cn("ui-avatarstack [--lui-as-size:34px] inline-flex", className)}
      data-open={open ? "" : undefined}
      role="group"
      aria-label={t.group}
      style={{ ...style, "--lui-as-size": `${size}px` } as React.CSSProperties}
      {...rest}
    >
      <button
        type="button"
        className="inline-flex py-[6px] px-[8px] border-0 rounded-lg bg-transparent cursor-pointer [transition:background_var(--dur)] hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? t.less : t.more.replace("{n}", String(people.length))}
        onClick={wissel}
      >
        <span className="inline-flex items-start" id={id}>
          {people.map((p, i) => (
            <span
              key={p.name + i}
              className="grid [justify-items:center] gap-[4px] w-[var(--lui-as-size)] ml-[calc(var(--lui-as-size)_*_-.32)] [transition:margin_.45s_cubic-bezier(.3,_1.3,_.5,_1),_width_.45s_cubic-bezier(.3,_1.3,_.5,_1),_opacity_.3s_var(--ease),_transform_.45s_cubic-bezier(.3,_1.3,_.5,_1)] [transition-delay:calc(var(--lui-as-i)_*_30ms)] first:ml-0 data-[hidden]:w-0 data-[hidden]:ml-0 data-[hidden]:opacity-[0] data-[hidden]:[transform:scale(.4)] [.ui-avatarstack[data-open]_&]:ml-[12px] [.ui-avatarstack[data-open]_&]:first:ml-0 motion-reduce:[transition:none]"
              data-hidden={!open && i >= max ? "" : undefined}
              style={{ "--lui-as-i": i } as React.CSSProperties}
            >
              <Avatar name={p.name} src={p.src} size={size} style={{ boxShadow: "0 0 0 2px var(--surface)" }} />
              <span className="max-w-[calc(var(--lui-as-size)_+_14px)] overflow-hidden text-ellipsis whitespace-nowrap text-[10.5px] font-semibold text-text-2 leading-[1] h-0 opacity-[0] [transition:opacity_.25s_var(--ease),_height_.3s_var(--ease)] [.ui-avatarstack[data-open]_&]:h-[11px] [.ui-avatarstack[data-open]_&]:opacity-[1] [.ui-avatarstack[data-open]_&]:[transition-delay:.15s] motion-reduce:[transition:none]">{p.name}</span>
            </span>
          ))}
          {extra > 0 ? (
            <span className="grid place-items-center w-[var(--lui-as-size)] h-[var(--lui-as-size)] ml-[calc(var(--lui-as-size)_*_-.32)] relative z-[1] rounded-full bg-surface-3 text-text-2 shadow-[0_0_0_2px_var(--surface)] text-[length:calc(var(--lui-as-size)_*_.34)] font-bold [transition:opacity_.2s_var(--ease),_transform_.3s_var(--ease-pop)] [.ui-avatarstack[data-open]_&]:w-0 [.ui-avatarstack[data-open]_&]:m-0 [.ui-avatarstack[data-open]_&]:opacity-[0] [.ui-avatarstack[data-open]_&]:[transform:scale(.4)] motion-reduce:[transition:none]" aria-hidden="true">
              +{extra}
            </span>
          ) : null}
        </span>
      </button>
    </div>
  );
});
