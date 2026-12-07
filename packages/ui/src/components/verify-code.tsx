"use client";
import * as React from "react";
import { cn } from "../lib/cn";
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
      className={cn("lui-verify", className)}
      data-state={stage}
      {...rest}
    >
      <span className="lui-verify-mark" aria-hidden="true">
        {klaar ? <Icon name="check" size={22} /> : icon ?? <Icon name="phone" size={20} />}
      </span>
      <h3 id={titelId} className="lui-verify-title">{klaar ? t.doneTitle : t.title}</h3>
      <p className="lui-verify-desc">{klaar ? t.doneDescription : t.description(destination)}</p>

      {!klaar && (
        <OtpInput
          ref={vakjes}
          className="lui-verify-otp"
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

      <p className="lui-verify-status" role="status" aria-live="polite">
        {stage === "error" ? t.wrong : ""}
      </p>

      {klaar ? (
        <button ref={verderRef} type="button" className="lui-verify-btn" onClick={onContinue}>
          <span className="lui-verify-btn-label">
            {t.continue}
            <Icon name="arrowRight" size={16} />
          </span>
        </button>
      ) : (
        <button
          type="button"
          className="lui-verify-btn"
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
              className={vulling ? "lui-verify-btn-fill" : "lui-verify-btn-base"}
              aria-hidden={vulling || undefined}
            >
              <span className="lui-verify-btn-label">
                {bezig && <span className="lui-verify-spin" aria-hidden="true" />}
                {bezig ? t.verifying : t.verify}
                {!bezig && (
                  <span className="lui-verify-count" aria-hidden="true">
                    {code.length}/{length}
                  </span>
                )}
              </span>
            </span>
          ))}
        </button>
      )}

      {!klaar && (
        <p className="lui-verify-resend">
          {t.noCode}{" "}
          {wacht > 0 ? (
            <span className="lui-verify-timer">{t.resendIn(klok(wacht))}</span>
          ) : (
            <button
              type="button"
              className="lui-verify-link"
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
