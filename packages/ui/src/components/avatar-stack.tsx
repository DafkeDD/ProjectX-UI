"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-avatarstack", className)}
      data-open={open ? "" : undefined}
      role="group"
      aria-label={t.group}
      style={{ ...style, "--lui-as-size": `${size}px` } as React.CSSProperties}
      {...rest}
    >
      <button
        type="button"
        className="lui-avatarstack-toggle"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? t.less : t.more.replace("{n}", String(people.length))}
        onClick={wissel}
      >
        <span className="lui-avatarstack-row" id={id}>
          {people.map((p, i) => (
            <span
              key={p.name + i}
              className="lui-avatarstack-item"
              data-hidden={!open && i >= max ? "" : undefined}
              style={{ "--lui-as-i": i } as React.CSSProperties}
            >
              <Avatar name={p.name} src={p.src} size={size} style={{ boxShadow: "0 0 0 2px var(--surface)" }} />
              <span className="lui-avatarstack-name">{p.name}</span>
            </span>
          ))}
          {extra > 0 ? (
            <span className="lui-avatarstack-more" aria-hidden="true">
              +{extra}
            </span>
          ) : null}
        </span>
      </button>
    </div>
  );
});
