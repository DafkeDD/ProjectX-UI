"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { VoiceButton } from "./voice-button";

export interface ComposerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Wordt aangeroepen bij Enter of een klik op de knop. */
  onSubmit: (text: string) => void;
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Tekst op de knop; laat leeg voor alleen een plus-icoon. */
  submitLabel?: React.ReactNode;
  /** Snelkeuzes onder het veld, bv. deadlines of labels. */
  children?: React.ReactNode;
  /** Microfoonknop tonen. */
  voice?: boolean;
  /** Taal van de spraakherkenning. */
  voiceLang?: string;
  /** Ingesproken tekst meteen toevoegen in plaats van in het veld zetten. */
  voiceAutoSubmit?: boolean;
  /** Meldingen van de spraakherkenning. */
  onVoiceNotice?: (message: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}

/**
 * Composer — invoerbalk om snel iets toe te voegen: veld, optionele
 * microfoon, toevoegknop en een rij snelkeuzes eronder.
 */
export const Composer = React.forwardRef<HTMLInputElement, ComposerProps>(function Composer(
  {
    onSubmit,
    value,
    onValueChange,
    placeholder = "Iets toevoegen…",
    submitLabel = "Toevoegen",
    children,
    voice = true,
    voiceLang,
    voiceAutoSubmit = true,
    onVoiceNotice,
    disabled,
    autoFocus,
    className,
    ...rest
  },
  ref
) {
  const [internal, setInternal] = React.useState("");
  const [listening, setListening] = React.useState(false);
  const text = value ?? internal;
  const input = React.useRef<HTMLInputElement | null>(null);

  const setText = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const submit = (raw?: string) => {
    const clean = (raw ?? text).trim();
    if (!clean) return;
    onSubmit(clean);
    setText("");
    input.current?.focus();
  };

  const capitalise = (sentence: string) => sentence.charAt(0).toUpperCase() + sentence.slice(1);

  return (
    <div className={cn("flex flex-col gap-[10px] min-w-0", className)} {...rest}>
      <div className={cn("flex items-center gap-[8px] p-[6px_6px_6px_14px] bg-surface border border-solid border-border-strong rounded-lg shadow-xs [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus-within:border-accent focus-within:shadow-ring", listening && "border-red shadow-ring-red")}>
        <input
          ref={(node) => {
            input.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
          }}
          className="flex-1 min-w-0 h-[calc(38px_*_var(--density))] border-0 outline-none bg-transparent text-md text-text placeholder:text-text-3 disabled:cursor-not-allowed"
          placeholder={listening ? "Aan het luisteren…" : placeholder}
          value={text}
          disabled={disabled}
          autoFocus={autoFocus}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          }}
        />

        {voice && (
          <VoiceButton
            size="sm"
            lang={voiceLang}
            className="border-transparent bg-transparent"
            onInterim={(spoken) => {
              setListening(true);
              setText(capitalise(spoken));
            }}
            onFinal={(spoken) => {
              setListening(false);
              const sentence = capitalise(spoken);
              if (voiceAutoSubmit) submit(sentence);
              else setText(sentence);
            }}
            onNotice={(message) => {
              setListening(false);
              onVoiceNotice?.(message);
            }}
          />
        )}

        <button
          type="button"
          className="flex-none inline-flex items-center gap-[7px] h-[calc(38px_*_var(--density))] py-0 px-[16px] border-0 rounded-md bg-accent text-accent-fg text-base font-[650] cursor-pointer [transition:background_var(--dur-fast),_opacity_var(--dur-fast)] [&:hover:not(:disabled)]:bg-accent-hover focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.45] disabled:cursor-not-allowed max-[520px]:py-0 max-[520px]:px-[12px]"
          disabled={disabled || !text.trim()}
          onClick={() => submit()}
        >
          <Icon name="plus" size={17} />
          {submitLabel && <span className="max-[520px]:hidden">{submitLabel}</span>}
        </button>
      </div>

      {children && <div className="flex flex-wrap items-center gap-[7px]">{children}</div>}
    </div>
  );
});
