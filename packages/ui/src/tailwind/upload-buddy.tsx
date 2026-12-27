"use client";
import * as React from "react";
import { cn } from "./tw";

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
      className={cn("ui-upbuddy [--lui-ub:var(--violet)] grid [justify-items:center] [align-content:center] gap-[14px] w-full max-w-[380px] min-h-[220px] py-[24px] px-[20px] rounded-xl border-[1.5px] border-dashed border-border-strong bg-surface [transition:border-color_var(--dur),_background_var(--dur)] data-[state=hungry]:border-[color:var(--lui-ub)] data-[state=hungry]:bg-[color:color-mix(in_oklab,_var(--lui-ub)_6%,_var(--surface))] data-[state=uploading]:border-solid data-[state=uploading]:border-border data-[state=done]:border-solid data-[state=done]:border-border data-[state=error]:border-red", className)}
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
        <div className="grid gap-[10px] w-full">
          <div className="relative h-[18px] rounded-full bg-[color:color-mix(in_oklab,_var(--lui-ub)_14%,_var(--surface-2))]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t.uploading(bestand?.name ?? "")}>
            <span className="absolute left-0 top-0 bottom-0 rounded-[inherit] bg-[color:var(--lui-ub)] [transition:width_.2s_linear]" style={{ width: `${Math.max(6, pct)}%` }} />
            <span className="relative block w-[84px] h-[84px] flex-none p-0 border-0 rounded-full bg-[color:var(--lui-ub)] cursor-pointer [transition:transform_var(--dur)_var(--ease-pop)] [animation:lui-upbuddy-adem_2.6s_ease-in-out_infinite] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring [&:hover:not(:disabled)]:[transform:scale(1.05)] [.ui-upbuddy[data-state='hungry']_&]:[transform:scale(1.12)] [.ui-upbuddy[data-state='hungry']_&]:[animation:lui-upbuddy-wiebel_.5s_ease-in-out_infinite_alternate] [.ui-upbuddy[data-state='error']_&]:bg-red [.ui-upbuddy[data-state='error']_&]:[animation:none] data-[size=sm]:absolute data-[size=sm]:top-[50%] data-[size=sm]:w-[34px] data-[size=sm]:h-[34px] data-[size=sm]:m-[-17px_0_0_-17px] data-[size=sm]:cursor-default data-[size=sm]:[transition:left_.2s_linear] data-[size=sm]:[animation:lui-upbuddy-ren_.32s_ease-in-out_infinite_alternate] motion-reduce:[animation:none] motion-reduce:data-[size=sm]:[animation:none] motion-reduce:[.ui-upbuddy[data-state='hungry']_&]:[animation:none]" data-size="sm" style={{ left: `${Math.max(6, pct)}%` }} aria-hidden="true">
              <i className="absolute top-[34%] w-[9%] h-[18%] rounded-[6px] bg-[color:#fff] [transition:height_var(--dur),_top_var(--dur)] first:left-[36%] [&:nth-child(2)]:right-[36%] [.ui-upbuddy[data-state='done']_&]:h-[6%] [.ui-upbuddy[data-state='done']_&]:top-[40%] [.ui-upbuddy[data-state='done']_&]:rounded-[6px_6px_0_0]" /><i className="absolute top-[34%] w-[9%] h-[18%] rounded-[6px] bg-[color:#fff] [transition:height_var(--dur),_top_var(--dur)] first:left-[36%] [&:nth-child(2)]:right-[36%] [.ui-upbuddy[data-state='done']_&]:h-[6%] [.ui-upbuddy[data-state='done']_&]:top-[40%] [.ui-upbuddy[data-state='done']_&]:rounded-[6px_6px_0_0]" />
            </span>
          </div>
          <div className="flex items-center gap-[10px] text-[12.5px] text-text-2 [&>span:first-child]:flex-1 [&>span:first-child]:min-w-0 [&>span:first-child]:overflow-hidden [&>span:first-child]:text-ellipsis [&>span:first-child]:whitespace-nowrap [&_small]:text-text-3">
            <span>{bestand?.name} <small>{bestand ? grootte(bestand.size) : ""}</small></span>
            <span className="font-bold tabular-nums">{pct}%</span>
            <button type="button" className="focus-visible:outline-none focus-visible:shadow-ring w-[24px] h-[24px] border-0 rounded-full bg-transparent text-text-3 text-[16px] cursor-pointer hover:bg-surface-2 hover:text-text" aria-label={t.cancel} onClick={reset}>×</button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="relative block w-[84px] h-[84px] flex-none p-0 border-0 rounded-full bg-[color:var(--lui-ub)] cursor-pointer [transition:transform_var(--dur)_var(--ease-pop)] [animation:lui-upbuddy-adem_2.6s_ease-in-out_infinite] disabled:cursor-default focus-visible:outline-none focus-visible:shadow-ring [&:hover:not(:disabled)]:[transform:scale(1.05)] [.ui-upbuddy[data-state='hungry']_&]:[transform:scale(1.12)] [.ui-upbuddy[data-state='hungry']_&]:[animation:lui-upbuddy-wiebel_.5s_ease-in-out_infinite_alternate] [.ui-upbuddy[data-state='error']_&]:bg-red [.ui-upbuddy[data-state='error']_&]:[animation:none] data-[size=sm]:absolute data-[size=sm]:top-[50%] data-[size=sm]:w-[34px] data-[size=sm]:h-[34px] data-[size=sm]:m-[-17px_0_0_-17px] data-[size=sm]:cursor-default data-[size=sm]:[transition:left_.2s_linear] data-[size=sm]:[animation:lui-upbuddy-ren_.32s_ease-in-out_infinite_alternate] motion-reduce:[animation:none] motion-reduce:data-[size=sm]:[animation:none] motion-reduce:[.ui-upbuddy[data-state='hungry']_&]:[animation:none]"
            aria-label={zone ? t.choose : staat === "done" ? t.done : staat === "error" ? t.error : t.idle}
            disabled={!zone}
            onClick={() => invoer.current?.click()}
          >
            <i className="absolute top-[34%] w-[9%] h-[18%] rounded-[6px] bg-[color:#fff] [transition:height_var(--dur),_top_var(--dur)] first:left-[36%] [&:nth-child(2)]:right-[36%] [.ui-upbuddy[data-state='done']_&]:h-[6%] [.ui-upbuddy[data-state='done']_&]:top-[40%] [.ui-upbuddy[data-state='done']_&]:rounded-[6px_6px_0_0]" /><i className="absolute top-[34%] w-[9%] h-[18%] rounded-[6px] bg-[color:#fff] [transition:height_var(--dur),_top_var(--dur)] first:left-[36%] [&:nth-child(2)]:right-[36%] [.ui-upbuddy[data-state='done']_&]:h-[6%] [.ui-upbuddy[data-state='done']_&]:top-[40%] [.ui-upbuddy[data-state='done']_&]:rounded-[6px_6px_0_0]" />
            <i className="absolute left-[50%] top-[60%] w-[22%] h-[6%] ml-[-11%] rounded-[0_0_40px_40px] bg-[color:#fff] [transition:height_var(--dur)_var(--ease-pop),_width_var(--dur)_var(--ease-pop),_margin_var(--dur)_var(--ease-pop)] [.ui-upbuddy[data-state='hungry']_&]:w-[36%] [.ui-upbuddy[data-state='hungry']_&]:h-[28%] [.ui-upbuddy[data-state='hungry']_&]:ml-[-18%] [.ui-upbuddy[data-state='hungry']_&]:top-[56%] [.ui-upbuddy[data-state='hungry']_&]:rounded-[40px] [.ui-upbuddy[data-state='hungry']_&]:bg-[color:color-mix(in_oklab,_#000_55%,_var(--lui-ub))] [.ui-upbuddy[data-state='eating']_&]:w-[36%] [.ui-upbuddy[data-state='eating']_&]:h-[28%] [.ui-upbuddy[data-state='eating']_&]:ml-[-18%] [.ui-upbuddy[data-state='eating']_&]:top-[56%] [.ui-upbuddy[data-state='eating']_&]:rounded-[40px] [.ui-upbuddy[data-state='eating']_&]:bg-[color:color-mix(in_oklab,_#000_55%,_var(--lui-ub))] [.ui-upbuddy[data-state='done']_&]:w-[30%] [.ui-upbuddy[data-state='done']_&]:h-[12%] [.ui-upbuddy[data-state='done']_&]:ml-[-15%] [.ui-upbuddy[data-state='error']_&]:rounded-[40px_40px_0_0] [.ui-upbuddy[data-state='error']_&]:top-[64%]" />
            {staat === "eating" ? <i className="absolute left-[-34px] top-[18px] w-[28px] h-[34px] rounded-[4px] bg-surface border-[1.5px] border-solid border-border-strong [animation:lui-upbuddy-slik_.45s_var(--ease)_forwards]" /> : null}
          </button>
          <div className="grid [justify-items:center] gap-[4px] text-center [&_strong]:text-[15px] [&_strong]:text-text [&_span]:text-[12.5px] [&_span]:text-text-3" aria-live="polite">
            <strong>{staat === "hungry" ? t.hungry : staat === "done" ? t.done : staat === "error" ? t.error : t.idle}</strong>
            {staat === "done" || staat === "error" ? (
              <>
                {bestand ? <span>{bestand.name} · {grootte(bestand.size)}</span> : null}
                <button type="button" className="mt-[6px] h-[30px] py-0 px-[12px] rounded-full border-0 bg-surface-2 text-text-2 text-[12.5px] font-semibold cursor-pointer hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring" onClick={reset}>{t.again}</button>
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
