"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { OtpInput } from "./otp-input";

export interface VerifyCodeTexts {
  title: React.ReactNode;
  /** Krijgt de bestemming mee (bv. een gemaskeerd gsm-nummer). */
  description: (destination?: React.ReactNode) => React.ReactNode;
  verify: React.ReactNode;
  verifying: React.ReactNode;
  wrong: React.ReactNode;
  doneTitle: React.ReactNode;
  doneDescription: React.ReactNode;
  continue: React.ReactNode;
  noCode: React.ReactNode;
  /** Krijgt het aantal resterende seconden mee als "0:30". */
  resendIn: (time: string) => React.ReactNode;
  resend: React.ReactNode;
}

const NL: VerifyCodeTexts = {
  title: "Bevestig je nummer",
  description: (bestemming) => (
    <>
      We stuurden een code naar {bestemming ? <strong>{bestemming}</strong> : "je gsm"}. Hij wordt vanzelf gecontroleerd.
    </>
  ),
  verify: "Code controleren",
  verifying: "Controleren…",
  wrong: "Die code klopt niet. Probeer opnieuw.",
  doneTitle: "Bevestigd",
  doneDescription: "Je nummer is bevestigd. Je kan verder.",
  continue: "Verder",
  noCode: "Geen code gekregen?",
  resendIn: (tijd) => `Opnieuw sturen over ${tijd}`,
  resend: "Opnieuw sturen",
};

export type VerifyCodeStage = "idle" | "verifying" | "done" | "error";

export interface VerifyCodeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Aantal cijfers. */
  length?: number;
  /** Waar de code naartoe ging, bv. "+32 470 ●● ●● 86". */
  destination?: React.ReactNode;
  /** Controleert de code; `false` of een fout = verkeerde code. */
  onVerify?: (code: string) => boolean | void | Promise<boolean | void>;
  /** Na hoeveel seconden "opnieuw sturen" kan. */
  resendAfter?: number;
  onResend?: () => void;
  /** Klik op "Verder" na een geslaagde controle. */
  onContinue?: () => void;
  /** Controleert vanzelf zodra alle vakjes vol zijn (standaard aan). */
  autoVerify?: boolean;
  icon?: React.ReactNode;
  texts?: Partial<VerifyCodeTexts>;
}

const klok = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * VerifyCode — kaart om een sms- of mailcode te bevestigen. De knop vult zich per cijfer,
 * de code wordt vanzelf gecontroleerd en de kaart toont daarna een bevestiging.
 */
export const VerifyCode = React.forwardRef<HTMLDivElement, VerifyCodeProps>(function VerifyCode(
  {
    length = 4,
    destination,
    onVerify,
    resendAfter = 30,
    onResend,
    onContinue,
    autoVerify = true,
    icon,
    texts: textsProp,
    className,
    ...rest
  },
  ref
) {
  const t = { ...NL, ...textsProp };
  const [code, setCode] = React.useState("");
  const [stage, setStage] = React.useState<VerifyCodeStage>("idle");
  const [wacht, setWacht] = React.useState(resendAfter);
  const beurt = React.useRef(0);
  const verderRef = React.useRef<HTMLButtonElement>(null);
  const vakjes = React.useRef<HTMLDivElement>(null);
  const titelId = React.useId();

  React.useEffect(() => () => void (beurt.current += 1), []);
  React.useEffect(() => {
    if (wacht <= 0 || stage === "done") return;
    const id = window.setTimeout(() => setWacht((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wacht, stage]);
  React.useEffect(() => {
    if (stage === "done") verderRef.current?.focus();
  }, [stage]);

  async function controleer(waarde = code) {
    if (waarde.length < length || stage === "verifying") return;
    const id = (beurt.current += 1);
    setStage("verifying");
    let ok = true;
    try {
      ok = (await onVerify?.(waarde)) !== false;
    } catch {
      ok = false;
    }
    if (id !== beurt.current) return;
    if (ok) setStage("done");
    else {
      setStage("error");
      setCode("");
      window.requestAnimationFrame(() => vakjes.current?.querySelector("input")?.focus());
    }
  }

  const klaar = stage === "done";
  const bezig = stage === "verifying";

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titelId}
      className={cn("ui-verify flex flex-col items-center text-center w-full max-w-[380px] p-[28px_26px_22px] bg-surface border border-solid border-border rounded-xl shadow-md motion-reduce:[&_*]:[animation:none]! motion-reduce:[&_*]:[transition:none]!", className)}
      data-state={stage}
      {...rest}
    >
      <span className="grid place-items-center w-[48px] h-[48px] mb-[14px] rounded-full bg-accent-tint text-accent border border-solid border-[color:color-mix(in_srgb,_var(--accent)_22%,_transparent)] [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [.ui-verify[data-state='done']_&]:bg-green-tint [.ui-verify[data-state='done']_&]:text-green [.ui-verify[data-state='done']_&]:[border-color:color-mix(in_srgb,_var(--green)_30%,_transparent)] [.ui-verify[data-state='done']_&]:[animation:lui-verify-pop_.45s_var(--ease-pop)]" aria-hidden="true">
        {klaar ? <Icon name="check" size={22} /> : icon ?? <Icon name="phone" size={20} />}
      </span>
      <h3 id={titelId} className="text-[19px] font-bold tracking-[-0.01em] text-text [.ui-verify[data-state='done']_&]:[animation:lui-verify-in_.35s_var(--ease-out)]">{klaar ? t.doneTitle : t.title}</h3>
      <p className="mt-[6px] text-sm leading-[1.5] text-text-2 max-w-[30ch] [&_strong]:text-text [&_strong]:font-[650] [&_strong]:whitespace-nowrap [.ui-verify[data-state='done']_&]:[animation:lui-verify-in_.35s_var(--ease-out)]">{klaar ? t.doneDescription : t.description(destination)}</p>

      {!klaar && (
        <OtpInput
          ref={vakjes}
          className="ui-verify-otp w-full max-w-[264px] mt-[22px]"
          length={length}
          value={code}
          invalid={stage === "error"}
          disabled={bezig}
          autoFocus
          onValueChange={(waarde) => {
            setCode(waarde);
            if (stage === "error") setStage("idle");
          }}
          onComplete={(waarde) => {
            if (autoVerify) void controleer(waarde);
          }}
        />
      )}

      <p className="min-h-[18px] mt-[8px] text-xs font-[550] text-red" role="status" aria-live="polite">
        {stage === "error" ? t.wrong : ""}
      </p>

      {klaar ? (
        <button ref={verderRef} type="button" className="ui-verify-btn relative overflow-hidden grid place-items-center w-full h-[46px] mt-[4px] py-0 px-[16px] border border-solid border-border rounded-md cursor-pointer bg-surface-2 text-text-2 text-sm font-[650] [transition:color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease)] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring [&:not(:disabled)]:border-accent [&[aria-busy]]:border-accent [.ui-verify[data-state='done']_&]:bg-accent [.ui-verify[data-state='done']_&]:text-accent-fg [.ui-verify[data-state='done']_&]:border-accent [.ui-verify[data-state='done']_&]:hover:bg-accent-hover" onClick={onContinue}>
          <span className="inline-flex items-center gap-[8px]">
            {t.continue}
            <Icon name="arrowRight" size={16} />
          </span>
        </button>
      ) : (
        <button
          type="button"
          className="ui-verify-btn relative overflow-hidden grid place-items-center w-full h-[46px] mt-[4px] py-0 px-[16px] border border-solid border-border rounded-md cursor-pointer bg-surface-2 text-text-2 text-sm font-[650] [transition:color_var(--dur)_var(--ease),_border-color_var(--dur)_var(--ease)] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring [&:not(:disabled)]:border-accent [&[aria-busy]]:border-accent [.ui-verify[data-state='done']_&]:bg-accent [.ui-verify[data-state='done']_&]:text-accent-fg [.ui-verify[data-state='done']_&]:border-accent [.ui-verify[data-state='done']_&]:hover:bg-accent-hover"
          disabled={code.length < length || bezig}
          aria-busy={bezig || undefined}
          style={{ ["--lui-verify-fill" as string]: bezig ? 1 : code.length / length }}
          onClick={() => void controleer()}
        >
          {[false, true].map((vulling) => (
            // Twee keer hetzelfde label: het tweede ligt op de vulling, in de contrastkleur,
            // en wordt afgeknipt tot waar de vulling komt. Zo blijft de tekst overal leesbaar.
            <span
              key={String(vulling)}
              className={vulling ? "absolute inset-[-1px] grid place-items-center bg-accent text-accent-fg [clip-path:inset(0_calc(100%_-_var(--lui-verify-fill,_0)_*_100%)_0_0)] [transition:clip-path_var(--dur-slow)_var(--ease-out),_background_var(--dur)_var(--ease)] [.ui-verify-btn:not(:disabled):hover_&]:bg-accent-hover" : "grid place-items-center"}
              aria-hidden={vulling || undefined}
            >
              <span className="inline-flex items-center gap-[8px]">
                {bezig && <span className="w-[14px] h-[14px] rounded-full border-[2px] border-solid border-[color:color-mix(in_srgb,_currentColor_35%,_transparent)] border-t-current [animation:lui-verify-spin_.7s_linear_infinite]" aria-hidden="true" />}
                {bezig ? t.verifying : t.verify}
                {!bezig && (
                  <span className="py-[1px] px-[7px] rounded-full text-[11px] font-bold tabular-nums bg-[color:color-mix(in_srgb,_currentColor_14%,_transparent)]" aria-hidden="true">
                    {code.length}/{length}
                  </span>
                )}
              </span>
            </span>
          ))}
        </button>
      )}

      {!klaar && (
        <p className="mt-[14px] text-xs text-text-3">
          {t.noCode}{" "}
          {wacht > 0 ? (
            <span className="tabular-nums text-text-2 font-[550]">{t.resendIn(klok(wacht))}</span>
          ) : (
            <button
              type="button"
              className="p-0 border-0 bg-none font-[650] text-accent cursor-pointer hover:[text-decoration:underline] focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-xs"
              onClick={() => {
                onResend?.();
                setWacht(resendAfter);
              }}
            >
              {t.resend}
            </button>
          )}
        </p>
      )}
    </div>
  );
});
