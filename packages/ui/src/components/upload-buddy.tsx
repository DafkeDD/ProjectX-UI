"use client";
import * as React from "react";
import { cn } from "../lib/cn";

export type UploadBuddyState = "idle" | "hungry" | "eating" | "uploading" | "done" | "error";

export interface UploadBuddyTexts {
  idle: string;
  hungry: string;
  hint: string;
  choose: string;
  uploading: (name: string) => string;
  done: string;
  error: string;
  again: string;
  cancel: string;
}

const STANDAARD: UploadBuddyTexts = {
  idle: "Voer me een bestand",
  hungry: "Laat los, ik heb honger!",
  hint: "of klik op mij om te kiezen",
  choose: "Bestand kiezen",
  uploading: (n) => `${n} uploaden`,
  done: "Upload voltooid",
  error: "Oei, dat lukte niet",
  again: "Nog een uploaden",
  cancel: "Annuleren",
};

export interface UploadBuddyProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onError"> {
  accept?: string;
  /** Doet het echte werk; roep voortgang(0…1) aan. false of een fout = mislukt. Laat weg voor een demo. */
  onUpload?: (file: File, voortgang: (deel: number) => void) => boolean | void | Promise<boolean | void>;
  onUploaded?: (file: File) => void;
  /** Duur van de demo-upload zonder onUpload (ms). */
  demoDuration?: number;
  texts?: Partial<UploadBuddyTexts>;
}

function grootte(b: number) {
  return b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;
}

/**
 * UploadBuddy — uploadzone met een vrolijk figuurtje. Sleep je een bestand erover, dan opent
 * het zijn mond; laat je los, dan slikt het het bestand in en rent het mee met de voortgang
 * tot 100 %.
 */
export const UploadBuddy = React.forwardRef<HTMLDivElement, UploadBuddyProps>(function UploadBuddy(
  { accept, onUpload, onUploaded, demoDuration = 2600, texts, className, ...rest },
  ref
) {
  const t = { ...STANDAARD, ...texts };
  const [staat, setStaat] = React.useState<UploadBuddyState>("idle");
  const [bestand, setBestand] = React.useState<File | null>(null);
  const [p, setP] = React.useState(0);
  const invoer = React.useRef<HTMLInputElement>(null);
  const run = React.useRef(0);

  const start = async (f: File) => {
    const mijn = ++run.current;
    setBestand(f);
    setP(0);
    setStaat("eating");
    await new Promise((r) => setTimeout(r, 450));
    if (mijn !== run.current) return;
    setStaat("uploading");
    const voortgang = (d: number) => { if (mijn === run.current) setP(Math.max(0, Math.min(1, d))); };
    try {
      let ok: boolean | void = undefined;
      if (onUpload) {
        ok = await onUpload(f, voortgang);
      } else {
        const t0 = Date.now();
        await new Promise<void>((klaar) => {
          const tik = () => {
            if (mijn !== run.current) return klaar();
            const d = (Date.now() - t0) / demoDuration;
            voortgang(d);
            if (d >= 1) klaar();
            else setTimeout(tik, 60);
          };
          tik();
        });
      }
      if (mijn !== run.current) return;
      if (ok === false) throw new Error("mislukt");
      setP(1);
      setStaat("done");
      onUploaded?.(f);
    } catch {
      if (mijn === run.current) setStaat("error");
    }
  };

  const reset = () => {
    run.current++;
    setStaat("idle");
    setBestand(null);
    setP(0);
  };

  const zone = staat === "idle" || staat === "hungry";
  const pct = Math.round(p * 100);

  return (
    <div
      ref={ref}
      className={cn("lui-upbuddy", className)}
      data-state={staat}
      onDragOver={(e) => { if (!zone) return; e.preventDefault(); if (staat !== "hungry") setStaat("hungry"); }}
      onDragLeave={(e) => { if (staat === "hungry" && !e.currentTarget.contains(e.relatedTarget as Node)) setStaat("idle"); }}
      onDrop={(e) => {
        if (!zone) return;
        e.preventDefault();
        const f = e.dataTransfer.files?.[0];
        if (f) void start(f);
        else setStaat("idle");
      }}
      {...rest}
    >
      <input
        ref={invoer}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void start(f);
        }}
      />
      {staat === "uploading" ? (
        <div className="lui-upbuddy-run">
          <div className="lui-upbuddy-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t.uploading(bestand?.name ?? "")}>
            <span className="lui-upbuddy-fill" style={{ width: `${Math.max(6, pct)}%` }} />
            <span className="lui-upbuddy-blob" data-size="sm" style={{ left: `${Math.max(6, pct)}%` }} aria-hidden="true">
              <i className="lui-upbuddy-eye" /><i className="lui-upbuddy-eye" />
            </span>
          </div>
          <div className="lui-upbuddy-meta">
            <span>{bestand?.name} <small>{bestand ? grootte(bestand.size) : ""}</small></span>
            <span className="lui-upbuddy-pct">{pct}%</span>
            <button type="button" className="lui-upbuddy-x" aria-label={t.cancel} onClick={reset}>×</button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="lui-upbuddy-blob"
            aria-label={zone ? t.choose : staat === "done" ? t.done : staat === "error" ? t.error : t.idle}
            disabled={!zone}
            onClick={() => invoer.current?.click()}
          >
            <i className="lui-upbuddy-eye" /><i className="lui-upbuddy-eye" />
            <i className="lui-upbuddy-mouth" />
            {staat === "eating" ? <i className="lui-upbuddy-doc" /> : null}
          </button>
          <div className="lui-upbuddy-text" aria-live="polite">
            <strong>{staat === "hungry" ? t.hungry : staat === "done" ? t.done : staat === "error" ? t.error : t.idle}</strong>
            {staat === "done" || staat === "error" ? (
              <>
                {bestand ? <span>{bestand.name} · {grootte(bestand.size)}</span> : null}
                <button type="button" className="lui-upbuddy-again" onClick={reset}>{t.again}</button>
              </>
            ) : (
              <span>{t.hint}</span>
            )}
          </div>
        </>
      )}
    </div>
  );
});
