"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";

export interface FileDropProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop" | "title"> {
  /** Toegestane types, bv. ".pdf,.png" of "image/*". */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Wordt aangeroepen met de gekozen of gesleepte bestanden. */
  onFiles?: (files: File[]) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Hoogste bestandsgrootte in bytes; grotere bestanden worden geweigerd. */
  maxSize?: number;
  /** Hoogste aantal bestanden in één keer. */
  maxFiles?: number;
  /** Geweigerde bestanden, met de reden erbij. */
  onReject?: (rejected: Array<{ file: File; reason: "type" | "size" | "count" }>) => void;
  /** Eigen tekst bij een weigering; geef null voor geen melding. */
  errorMessage?: (rejected: Array<{ file: File; reason: "type" | "size" | "count" }>) => React.ReactNode;
  /** Regeltje onder de zone, bv. "PDF, DOC · max 1 MB". */
  hint?: React.ReactNode;
}

const leesbaar = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

/** Kijkt of het bestand past bij het accept-patroon (".pdf", "image/*", …). */
function pastBijAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const naam = file.name.toLowerCase();
  return accept.split(",").some((deel) => {
    const patroon = deel.trim().toLowerCase();
    if (!patroon) return true;
    if (patroon.startsWith(".")) return naam.endsWith(patroon);
    if (patroon.endsWith("/*")) return file.type.startsWith(patroon.slice(0, -1));
    return file.type === patroon;
  });
}

/** FileDrop — sleepzone met bestandskiezer, grenzen en een foutmelding. */
export const FileDrop = React.forwardRef<HTMLDivElement, FileDropProps>(function FileDrop(
  {
    accept,
    multiple,
    disabled,
    onFiles,
    title = "Sleep bestanden hierheen",
    description = "of klik om te bladeren",
    icon,
    maxSize,
    maxFiles,
    onReject,
    errorMessage,
    hint,
    className,
    children,
    ...rest
  },
  ref
) {
  const [dragging, setDragging] = React.useState(false);
  const [fout, setFout] = React.useState<React.ReactNode>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handle = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const alle = Array.from(files);

    const geweigerd: Array<{ file: File; reason: "type" | "size" | "count" }> = [];
    const goed: File[] = [];
    for (const file of alle) {
      if (!pastBijAccept(file, accept)) geweigerd.push({ file, reason: "type" });
      else if (maxSize !== undefined && file.size > maxSize) geweigerd.push({ file, reason: "size" });
      else if (maxFiles !== undefined && goed.length >= maxFiles) geweigerd.push({ file, reason: "count" });
      else goed.push(file);
    }

    if (geweigerd.length > 0) {
      onReject?.(geweigerd);
      if (errorMessage) {
        setFout(errorMessage(geweigerd));
      } else {
        const eerste = geweigerd[0];
        setFout(
          eerste.reason === "type"
            ? `Alleen ${accept} is toegestaan.`
            : eerste.reason === "size"
              ? `${eerste.file.name} is groter dan ${leesbaar(maxSize ?? 0)}.`
              : `Hoogstens ${maxFiles} bestand${maxFiles === 1 ? "" : "en"} tegelijk.`
        );
      }
    } else {
      setFout(null);
    }

    if (goed.length > 0) onFiles?.(goed);
  };

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      className={cn("ui-filedrop flex flex-col items-center gap-[6px] py-[48px] px-[24px] text-center cursor-pointer select-none bg-surface border-[2px] border-dashed border-border rounded-lg [transition:border-color_var(--dur),_background_var(--dur),_color_var(--dur)] hover:border-accent hover:bg-accent-tint focus-visible:outline-none focus-visible:shadow-ring focus-visible:border-accent", dragging && "ui-filedrop-dragging border-accent bg-accent-tint", disabled && "opacity-[.55] cursor-not-allowed", className)}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) handle(event.dataTransfer.files);
      }}
      {...rest}
    >
      <input
        ref={inputRef}
        type="file"
        className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => handle(event.target.files)}
      />
      <span className="grid place-items-center w-[60px] h-[60px] rounded-lg bg-surface-2 border border-solid border-border text-accent mb-[8px] [transition:background_var(--dur),_border-color_var(--dur)] [.ui-filedrop:hover_&]:bg-[color:color-mix(in_srgb,_var(--accent)_16%,_transparent)] [.ui-filedrop:hover_&]:border-accent [.ui-filedrop-dragging_&]:bg-[color:color-mix(in_srgb,_var(--accent)_16%,_transparent)] [.ui-filedrop-dragging_&]:border-accent">{icon ?? <Icon name="upload" size={24} />}</span>
      <span className="text-[14.5px] font-semibold text-text">{title}</span>
      {description && <span className="text-[13px] text-text-3">{description}</span>}
      {hint && <span className="text-xs text-text-3">{hint}</span>}
      {fout && (
        <span className="inline-flex items-center gap-[6px] mt-[4px] py-[5px] px-[10px] rounded-full bg-[color:color-mix(in_oklab,_var(--red)_12%,_transparent)] text-red text-[12.5px] font-semibold [animation:lui-filedrop-shake_.32s_var(--ease)] motion-reduce:[animation:none]" role="alert">
          <Icon name="alertCircle" size={14} />
          {fout}
        </span>
      )}
      {children}
    </div>
  );
});

export interface FileItemProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  size?: number;
  /** Uploadvoortgang 0–100; laat weg als het bestand klaar is. */
  progress?: number;
  onRemove?: () => void;
  icon?: React.ReactNode;
}

/** FileItem — regel met bestandsnaam, grootte en verwijderknop. */
export const FileItem = React.forwardRef<HTMLDivElement, FileItemProps>(function FileItem(
  { name, size, progress, onRemove, icon, className, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("flex items-center gap-[12px] py-[11px] px-[13px] bg-surface border border-solid border-border rounded-md", className)} {...rest}>
      <span className="grid place-items-center w-[32px] h-[32px] flex-none rounded-sm bg-surface-3 text-text-3">{icon ?? <Icon name="file" size={17} />}</span>
      <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
        <span className="text-[13.5px] font-[550] text-text overflow-hidden text-ellipsis whitespace-nowrap">{name}</span>
        {size !== undefined && <span className="text-sm text-text-3">{formatBytes(size)}</span>}
        {progress !== undefined && progress < 100 && (
          <span className="block h-[4px] mt-[4px] bg-surface-3 rounded-full overflow-hidden">
            <span className="block h-full bg-accent rounded-[inherit] [transition:width_.3s_var(--ease-out)]" style={{ width: `${progress}%` }} />
          </span>
        )}
      </div>
      {onRemove && (
        <button type="button" className="flex-none grid place-items-center w-[28px] h-[28px] border-0 bg-transparent text-text-3 rounded-xs cursor-pointer hover:bg-red-tint hover:text-red" aria-label={`${name} verwijderen`} onClick={onRemove}>
          <Icon name="x" size={15} />
        </button>
      )}
    </div>
  );
});

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
