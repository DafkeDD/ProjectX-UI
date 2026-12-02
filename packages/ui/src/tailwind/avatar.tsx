"use client";
import * as React from "react";
import { cn } from "./tw";

export function initialsFrom(name: string): string {
  // Enkel woorden die met een letter of cijfer beginnen; Array.from knipt een emoji niet doormidden.
  const woorden = name.split(" ").filter((part) => /^[\p{L}\p{N}]/u.test(part));
  if (woorden.length === 0) return Array.from(name.trim())[0] ?? "";
  return woorden
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join("")
    .toUpperCase();
}

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Naam waaruit de initialen worden afgeleid. */
  name?: string;
  /** Eigen letters in plaats van de afgeleide initialen, bv. een trigram. */
  initials?: string;
  src?: string;
  alt?: string;
  size?: number;
  /** Vierkant met afgeronde hoeken in plaats van rond. */
  square?: boolean;
  /** Overschrijft de achtergrondkleur (standaard de accentkleur). */
  color?: string;
  /** Statusstip rechtsonder. */
  status?: "online" | "busy" | "offline";
}

const STATUS = {
  online: "bg-green",
  busy: "bg-amber",
  offline: "bg-text-3",
} as const;

const AVATAR =
  "relative inline-flex flex-none select-none items-center justify-center overflow-visible rounded-full bg-accent font-[650] tracking-[-0.01em] text-accent-fg";

/** Avatar — foto of initialen, met optionele statusstip. (Tailwind-versie) */
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name = "", initials, src, alt, size = 36, square, color, status, className, style, children, ...rest },
  ref
) {
  const [failed, setFailed] = React.useState(false);
  const showImage = src && !failed;

  return (
    <span
      ref={ref}
      data-slot="avatar"
      className={cn(AVATAR, square && "rounded-sm", className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: color, ...style }}
      {...rest}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="block size-full animate-overlay-in rounded-[inherit] object-cover"
          src={src}
          alt={alt ?? name}
          onError={() => setFailed(true)}
        />
      ) : (
        (children ?? initials ?? initialsFrom(name))
      )}
      {status && (
        <span
          data-status={status}
          className={cn("absolute right-0 bottom-0 rounded-full border-2 border-surface", STATUS[status])}
          style={{ width: Math.max(8, size * 0.26), height: Math.max(8, size * 0.26) }}
        />
      )}
    </span>
  );
});

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximaal aantal zichtbare avatars; de rest wordt "+n". */
  max?: number;
  size?: number;
}

/** AvatarGroup — overlappende rij avatars met een "+n"-teller. (Tailwind-versie) */
export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { max = 4, size = 30, className, children, ...rest },
  ref
) {
  const items = React.Children.toArray(children);
  const shown = items.slice(0, max);
  const overflow = items.length - shown.length;

  return (
    <div
      ref={ref}
      className={cn(
        "group/avatars inline-flex items-center",
        "[&>[data-slot=avatar]]:-ml-2 [&>[data-slot=avatar]]:shadow-[0_0_0_2px_var(--surface)]",
        "[&>[data-slot=avatar]]:transition-[margin,transform] [&>[data-slot=avatar]]:duration-[var(--dur-slow)] [&>[data-slot=avatar]]:ease-[var(--ease-pop)]",
        "[&>[data-slot=avatar]]:first:ml-0",
        "can-hover:[&>[data-slot=avatar]]:not-first:-ml-0.5",
        "[&>[data-slot=avatar]]:hover:z-[1] [&>[data-slot=avatar]]:hover:-translate-y-[3px]",
        className
      )}
      {...rest}
    >
      {shown.map((child, index) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<AvatarProps>, { size, key: index })
          : child
      )}
      {overflow > 0 && (
        <span
          data-slot="avatar"
          className={cn(AVATAR, "bg-surface-3 text-text-2")}
          style={{ width: size, height: size, fontSize: size * 0.34 }}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
});
