"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useControllableState } from "../lib/hooks";

export interface PromptAttachment {
  id: string;
  name: string;
  /** Grootte in bytes; wordt zelf leesbaar gemaakt. */
  size?: number;
  /** Icoonnaam of eigen element links in het chipje. */
  icon?: React.ReactNode;
}

export interface PromptInputProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Versturen met Enter of de knop. */
  onSubmit?: (value: string) => void;
  /** Toont een stopknop in plaats van versturen. */
  streaming?: boolean;
  onStop?: () => void;
  placeholder?: string;
  disabled?: boolean;
  /** Hoogste aantal regels voordat het veld gaat scrollen. */
  maxRows?: number;
  minRows?: number;
  /** Bijlagen boven het veld. */
  attachments?: PromptAttachment[];
  onRemoveAttachment?: (id: string) => void;
  /** Paperclip tonen. */
  onAttach?: () => void;
  /** Knoppen links onderaan, bv. een modelkiezer. */
  toolbar?: React.ReactNode;
  /** Tekst rechts onderaan, bv. een teller of sneltoets. */
  hint?: React.ReactNode;
  /** Hoogste aantal tekens; toont een teller zodra je in de buurt komt. */
  maxLength?: number;
  /** Suggesties boven het veld die het veld invullen. */
  suggestions?: string[];
  onSuggestionSelect?: (suggestion: string) => void;
  autoFocus?: boolean;
  label?: string;
}

const leesbaar = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

/**
 * PromptInput — invoerveld voor een gesprek met een model: groeit mee met de
 * tekst, Enter verstuurt, Shift+Enter maakt een regel, en tijdens het
 * antwoorden wordt de knop een stopknop.
 */
export const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(
  function PromptInput(
    {
      value,
      defaultValue = "",
      onValueChange,
      onSubmit,
      streaming,
      onStop,
      placeholder = "Stel een vraag…",
      disabled,
      maxRows = 10,
      minRows = 1,
      attachments,
      onRemoveAttachment,
      onAttach,
      toolbar,
      hint,
      maxLength,
      suggestions,
      onSuggestionSelect,
      autoFocus,
      label = "Bericht",
      className,
      ...rest
    },
    ref
  ) {
    const [tekst, setTekst] = useControllableState<string>({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    const veld = React.useRef<HTMLTextAreaElement>(null);
    const zetRef = (node: HTMLTextAreaElement | null) => {
      (veld as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
    };

    /* Meegroeien: hoogte eerst terugzetten, anders krimpt het veld nooit. */
    React.useLayoutEffect(() => {
      const el = veld.current;
      if (!el) return;
      el.style.height = "auto";
      const regel = parseFloat(getComputedStyle(el).lineHeight) || 20;
      const rand = el.offsetHeight - el.clientHeight;
      el.style.height = `${Math.min(el.scrollHeight, regel * maxRows + rand)}px`;
    }, [tekst, maxRows]);

    const verstuur = () => {
      const schoon = tekst.trim();
      if (!schoon || disabled || streaming) return;
      onSubmit?.(schoon);
      if (value === undefined) setTekst("");
    };

    const teller = maxLength !== undefined && tekst.length > maxLength * 0.8;

    return (
      <div
        className={cn("flex flex-col gap-[8px] w-full", disabled && "ui-prompt-disabled", className)}
        data-streaming={streaming ? "" : undefined}
        {...rest}
      >
        {suggestions && suggestions.length > 0 && !tekst && (
          <div className="flex flex-wrap gap-[6px]">
            {suggestions.map((suggestie) => (
              <button
                key={suggestie}
                type="button"
                className="py-[5px] px-[11px] border border-solid border-border rounded-full bg-surface text-text-2 text-[12.5px] cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast),_border-color_var(--dur-fast)] hover:bg-surface-2 hover:text-text hover:border-border-strong focus-visible:outline-none focus-visible:shadow-ring"
                onClick={() => {
                  setTekst(suggestie);
                  onSuggestionSelect?.(suggestie);
                  veld.current?.focus();
                }}
              >
                {suggestie}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-[8px] p-[10px_10px_8px] border border-solid border-border-strong rounded-md bg-surface [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus-within:border-accent focus-within:shadow-ring [.ui-prompt-disabled_&]:bg-surface-2 [.ui-prompt-disabled_&]:opacity-[.7]">
          {attachments && attachments.length > 0 && (
            <div className="flex flex-wrap gap-[6px]">
              {attachments.map((bijlage) => (
                <span className="inline-flex items-center gap-[6px] max-w-[220px] p-[4px_6px_4px_9px] border border-solid border-border rounded-sm bg-surface-2 text-[12px] text-text-2" key={bijlage.id}>
                  {bijlage.icon ?? <Icon name="file" size={14} />}
                  <span className="overflow-hidden text-ellipsis whitespace-nowrap">{bijlage.name}</span>
                  {bijlage.size !== undefined && (
                    <span className="flex-none text-text-3 tabular-nums">{leesbaar(bijlage.size)}</span>
                  )}
                  {onRemoveAttachment && (
                    <button
                      type="button"
                      className="grid place-items-center flex-none w-[18px] h-[18px] p-0 border-0 rounded-xs bg-transparent text-text-3 cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
                      onClick={() => onRemoveAttachment(bijlage.id)}
                      aria-label={`${bijlage.name} verwijderen`}
                    >
                      <Icon name="x" size={12} />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}

          <textarea
            ref={zetRef}
            className="w-full border-0 outline-none [resize:none] overflow-y-auto py-[2px] px-[4px] bg-transparent text-text text-base leading-[1.55] max-h-[40vh] placeholder:text-text-3"
            rows={minRows}
            value={tekst}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            autoFocus={autoFocus}
            aria-label={label}
            onChange={(event) => setTekst(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                verstuur();
              }
            }}
          />

          <div className="flex items-center justify-between gap-[10px]">
            <div className="flex items-center gap-[6px]">
              {onAttach && (
                <button
                  type="button"
                  className="grid place-items-center w-[30px] h-[30px] p-0 border-0 rounded-sm bg-transparent text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-2 [&:hover:not(:disabled)]:text-text focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.4] disabled:cursor-not-allowed"
                  onClick={onAttach}
                  disabled={disabled}
                  aria-label="Bestand toevoegen"
                >
                  <Icon name="link" size={16} />
                </button>
              )}
              {toolbar}
            </div>

            <div className="flex items-center gap-[6px]">
              {maxLength !== undefined && teller && (
                <span className="text-[12px] text-text-3 tabular-nums data-[over]:text-red data-[over]:font-semibold" data-over={tekst.length >= maxLength ? "" : undefined}>
                  {tekst.length}/{maxLength}
                </span>
              )}
              {hint && <span className="text-[12px] text-text-3">{hint}</span>}
              {streaming ? (
                <button type="button" className="grid place-items-center w-[32px] h-[32px] p-0 flex-none border-0 rounded-sm bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] [&:hover:not(:disabled)]:bg-accent-hover disabled:opacity-[.35] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:shadow-ring data-[stop]:bg-text data-[stop]:text-surface" data-stop="" onClick={onStop} aria-label="Stoppen">
                  <span className="w-[11px] h-[11px] rounded-[2px] bg-current" />
                </button>
              ) : (
                <button
                  type="button"
                  className="grid place-items-center w-[32px] h-[32px] p-0 flex-none border-0 rounded-sm bg-accent text-accent-fg cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] [&:hover:not(:disabled)]:bg-accent-hover disabled:opacity-[.35] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:shadow-ring data-[stop]:bg-text data-[stop]:text-surface"
                  onClick={verstuur}
                  disabled={disabled || !tekst.trim()}
                  aria-label="Versturen"
                >
                  <Icon name="arrowUp" size={17} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
