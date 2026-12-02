"use client";
import * as React from "react";
import { cn } from "./tw";
import { useControllableState } from "../lib/hooks";
import { Button } from "./button";
import { Icon, type IconName } from "../icons/icon";
import { Dialog, DialogContent } from "./dialog";

export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Extra inhoud tussen de tekst en de knoppen. */
  children?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Rode bevestigknop en waarschuwingsicoon, voor onomkeerbare acties. */
  destructive?: boolean;
  icon?: IconName | null;
  /**
   * Wordt aangeroepen als de gebruiker bevestigt. Geef je een belofte terug,
   * dan blijft de knop laden tot ze klaar is en sluit de dialoog daarna.
   */
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
  className?: string;
}

/**
 * AlertDialog — bevestiging voor een actie die je niet zomaar terugdraait.
 * Anders dan Dialog: geen kruisje, klik naast de dialoog sluit niet, en de
 * focus staat op Annuleren.
 */
export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel = "Bevestigen",
  cancelLabel = "Annuleren",
  destructive,
  icon,
  onConfirm,
  onCancel,
  className,
}: AlertDialogProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [bezig, setBezig] = React.useState(false);
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (isOpen) window.setTimeout(() => cancelRef.current?.focus(), 0);
  }, [isOpen]);

  const naam = icon === null ? null : (icon ?? (destructive ? "alert" : "help"));

  const bevestig = async () => {
    try {
      setBezig(true);
      await onConfirm?.();
      setIsOpen(false);
    } finally {
      setBezig(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        size="sm"
        hideClose
        static
        role="alertdialog"
        className={cn("p-[24px]", className)}
      >
        <div className="flex gap-[14px] items-start">
          {naam && (
            <span className={cn("grid place-items-center flex-none w-[38px] h-[38px] rounded-full bg-accent-tint text-accent [animation:lui-alert-icon-in_.45s_var(--ease-pop)_.06s_both] [&_svg]:[animation:lui-alert-glyph_.5s_var(--ease-pop)_.2s_both]", destructive && "bg-red-tint text-red [animation:lui-alert-icon-in_.45s_var(--ease-pop)_.06s_both,_lui-ring-pulse_1s_var(--ease-out)_.4s_2]")}>
              <Icon name={naam} size={20} />
            </span>
          )}
          <div className="[&>*]:[animation:lui-rise_.32s_var(--ease-out)_both] [&>:nth-child(2)]:[animation-delay:40ms] [&>:nth-child(n+3)]:[animation-delay:80ms] min-w-0">
            <h2 className="text-lg font-[650] tracking-[-0.01em] text-text leading-[1.3]">{title}</h2>
            {description && <p className="mt-[6px] text-[13.5px] leading-[1.55] text-text-3">{description}</p>}
            {children}
          </div>
        </div>

        <div className="flex justify-end gap-[8px] mt-[22px] max-[480px]:flex-col-reverse max-[480px]:[&>*]:w-full">
          <Button
            ref={cancelRef}
            variant="secondary"
            disabled={bezig}
            onClick={() => {
              onCancel?.();
              setIsOpen(false);
            }}
          >
            {cancelLabel}
          </Button>
          <Button variant={destructive ? "danger" : "primary"} loading={bezig} onClick={bevestig}>
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* useConfirm — bevestigen zonder zelf state bij te houden             */
/* ------------------------------------------------------------------ */
type ConfirmOptions = Omit<AlertDialogProps, "open" | "defaultOpen" | "onOpenChange" | "onConfirm" | "onCancel">;

const ConfirmContext = React.createContext<((options: ConfirmOptions) => Promise<boolean>) | null>(null);

/** Zet dit een keer bovenaan je app; daarna werkt useConfirm overal eronder. */
export function ConfirmProvider({ children }: { children?: React.ReactNode }) {
  const [vraag, setVraag] = React.useState<ConfirmOptions | null>(null);
  const antwoord = React.useRef<(waarde: boolean) => void>(undefined);

  const confirm = React.useCallback((options: ConfirmOptions) => {
    setVraag(options);
    return new Promise<boolean>((resolve) => {
      antwoord.current = resolve;
    });
  }, []);

  const sluit = (waarde: boolean) => {
    antwoord.current?.(waarde);
    antwoord.current = undefined;
    setVraag(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {vraag && (
        <AlertDialog
          {...vraag}
          open
          onOpenChange={(next) => {
            if (!next) sluit(false);
          }}
          onConfirm={() => sluit(true)}
          onCancel={() => sluit(false)}
        />
      )}
    </ConfirmContext.Provider>
  );
}

/**
 * const confirm = useConfirm();
 * if (await confirm({ title: "Afspraak verwijderen?", destructive: true })) { … }
 */
export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
  const context = React.useContext(ConfirmContext);
  if (!context) throw new Error("useConfirm() heeft een <ConfirmProvider> nodig.");
  return context;
}
