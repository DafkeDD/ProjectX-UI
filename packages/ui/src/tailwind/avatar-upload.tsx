"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { Avatar } from "./avatar";
import { toSquareDataUrl } from "../lib/image";

export interface AvatarUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onError"> {
  /** Huidige foto als URL of data-URL. */
  value?: string | null;
  /** Naam voor de initialen wanneer er geen foto is. */
  name?: string;
  size?: number;
  /** Krijgt de nieuwe data-URL, of null bij verwijderen. */
  onChange?: (dataUrl: string | null) => void;
  onError?: (message: string) => void;
  /** Zijde van de bewaarde afbeelding in pixels. */
  outputSize?: number;
  disabled?: boolean;
  /** Knoppen naast de avatar tonen. */
  showActions?: boolean;
  addLabel?: string;
  changeLabel?: string;
  removeLabel?: string;
}

/**
 * AvatarUpload — avatar met camerabadge en bestandskiezer. De afbeelding wordt
 * in de browser bijgesneden en verkleind, dus je bewaart een compacte data-URL.
 */
export const AvatarUpload = React.forwardRef<HTMLDivElement, AvatarUploadProps>(
  function AvatarUpload(
    {
      value,
      name = "",
      size = 64,
      onChange,
      onError,
      outputSize = 160,
      disabled,
      showActions = true,
      addLabel = "Foto toevoegen",
      changeLabel = "Foto wijzigen",
      removeLabel = "Verwijderen",
      className,
      ...rest
    },
    ref
  ) {
    const input = React.useRef<HTMLInputElement>(null);

    const pick = () => {
      if (!disabled) input.current?.click();
    };

    const handle = async (file?: File | null) => {
      if (!file) return;
      try {
        onChange?.(await toSquareDataUrl(file, { size: outputSize }));
      } catch (error) {
        onError?.(error instanceof Error ? error.message : "Uploaden mislukt");
      }
    };

    return (
      <div ref={ref} className={cn("flex items-center gap-[16px] flex-wrap", className)} {...rest}>
        <button
          type="button"
          className="ui-avatar-upload-btn relative inline-flex p-0 border-0 bg-transparent cursor-pointer rounded-full focus-visible:outline-none focus-visible:shadow-ring disabled:cursor-not-allowed disabled:opacity-[.6]"
          onClick={pick}
          disabled={disabled}
          aria-label={value ? changeLabel : addLabel}
          title={value ? changeLabel : addLabel}
        >
          <Avatar name={name} src={value ?? undefined} size={size} />
          <span className="absolute right-[-2px] bottom-[-2px] grid place-items-center rounded-full bg-accent text-accent-fg border-[2px] border-solid border-surface [transition:background_var(--dur-fast)] [.ui-avatar-upload-btn:hover_&]:bg-accent-hover" style={{ width: size * 0.34, height: size * 0.34 }}>
            <Icon name="camera" size={Math.max(11, size * 0.18)} />
          </span>
        </button>

        <input
          ref={input}
          type="file"
          accept="image/*"
          className="absolute w-[1px] h-[1px] p-0 m-[-1px] overflow-hidden [clip:rect(0,_0,_0,_0)] [clip-path:inset(50%)] whitespace-nowrap border-0"
          disabled={disabled}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void handle(file);
          }}
        />

        {showActions && (
          <div className="flex flex-wrap gap-[8px]">
            <button type="button" className="inline-flex items-center gap-[7px] h-[calc(32px_*_var(--density))] py-0 px-[12px] border border-solid border-border rounded-sm bg-surface text-text-2 text-[12.5px] font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-hover [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed" onClick={pick} disabled={disabled}>
              <Icon name="camera" size={14} />
              {value ? changeLabel : addLabel}
            </button>
            {value && (
              <button
                type="button"
                className="inline-flex items-center gap-[7px] h-[calc(32px_*_var(--density))] py-0 px-[12px] border border-solid border-border rounded-sm bg-surface text-[12.5px] font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed text-red border-red-border [&:hover:not(:disabled)]:bg-red-tint [&:hover:not(:disabled)]:text-red"
                onClick={() => onChange?.(null)}
                disabled={disabled}
              >
                <Icon name="trash" size={14} />
                {removeLabel}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
);
