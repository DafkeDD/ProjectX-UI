"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon, type IconName } from "../icons/icon";

export type ToolCallStatus = "pending" | "running" | "success" | "error";

export interface ToolCallProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Naam van het gereedschap, bv. "zoek_klant". */
  name: React.ReactNode;
  status?: ToolCallStatus;
  icon?: IconName;
  /** Korte samenvatting op de regel zelf, bv. "3 resultaten". */
  summary?: React.ReactNode;
  /** Wat erin ging; wordt als JSON getoond wanneer het geen string is. */
  input?: unknown;
  /** Wat eruit kwam. */
  output?: unknown;
  /** Foutmelding bij status "error". */
  error?: React.ReactNode;
  /** Duur in milliseconden. */
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Compacte chip in plaats van een kaart. */
  compact?: boolean;
}

const ICOON: Record<ToolCallStatus, IconName> = {
  pending: "clock",
  running: "loader",
  success: "check",
  error: "alertCircle",
};

const alsTekst = (waarde: unknown) => {
  if (waarde === undefined || waarde === null) return "";
  if (typeof waarde === "string") return waarde;
  try {
    return JSON.stringify(waarde, null, 2);
  } catch {
    return String(waarde);
  }
};

/**
 * ToolCall — regel die laat zien welk gereedschap een model aanriep, met welke
 * invoer, en wat eruit kwam. Dichtgeklapt is het één regel; open zie je alles.
 */
export const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(function ToolCall(
  {
    name,
    status = "success",
    icon,
    summary,
    input,
    output,
    error,
    duration,
    open,
    defaultOpen,
    onOpenChange,
    compact,
    className,
    ...rest
  },
  ref
) {
  const [intern, setIntern] = React.useState(defaultOpen ?? false);
  const uitgeklapt = open ?? intern;
  const zetOpen = (waarde: boolean) => {
    if (open === undefined) setIntern(waarde);
    onOpenChange?.(waarde);
  };

  const invoer = alsTekst(input);
  const uitvoer = alsTekst(output);
  const heeftDetails = Boolean(invoer || uitvoer || error);

  return (
    <div
      ref={ref}
      className={cn("ui-toolcall border border-solid border-border rounded-sm bg-surface overflow-hidden", compact && "rounded-full data-[open]:rounded-sm", className)}
      data-status={status}
      data-open={uitgeklapt ? "" : undefined}
      {...rest}
    >
      <button
        type="button"
        className="flex items-center gap-[8px] w-full py-[7px] px-[11px] border-0 bg-transparent text-[13px] text-text-2 text-start cursor-pointer disabled:cursor-default [&:hover:not(:disabled)]:bg-surface-2 focus-visible:outline-none focus-visible:shadow-ring"
        onClick={() => zetOpen(!uitgeklapt)}
        aria-expanded={heeftDetails ? uitgeklapt : undefined}
        disabled={!heeftDetails}
      >
        <span className="grid place-items-center flex-none w-[20px] h-[20px] rounded-full bg-surface-3 text-text-3 [.ui-toolcall[data-status='success']_&]:bg-[color:color-mix(in_oklab,_var(--green)_16%,_transparent)] [.ui-toolcall[data-status='success']_&]:text-green [.ui-toolcall[data-status='error']_&]:bg-[color:color-mix(in_oklab,_var(--red)_16%,_transparent)] [.ui-toolcall[data-status='error']_&]:text-red [.ui-toolcall[data-status='running']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_16%,_transparent)] [.ui-toolcall[data-status='running']_&]:text-accent [.ui-toolcall[data-status='running']_&]:[&>svg]:[animation:lui-toolcall-spin_1s_linear_infinite]">
          <Icon name={icon ?? ICOON[status]} size={13} />
        </span>
        <span className="font-mono font-semibold text-text">{name}</span>
        {summary && <span className="flex-1 min-w-0 text-text-3 overflow-hidden text-ellipsis whitespace-nowrap">{summary}</span>}
        {duration !== undefined && (
          <span className="flex-none text-[11.5px] text-text-3 tabular-nums">
            {duration < 1000 ? `${Math.round(duration)} ms` : `${(duration / 1000).toFixed(1)} s`}
          </span>
        )}
        {heeftDetails && <span className="flex-none w-[6px] h-[6px] border-r-[1.5px] border-r-text-3 border-b-[1.5px] border-solid border-b-text-3 [transform:rotate(45deg)_translate(-1px,_-1px)] [transition:transform_var(--dur-fast)] [.ui-toolcall[data-open]_&]:[transform:rotate(225deg)_translate(-1px,_-1px)]" aria-hidden="true" />}
      </button>

      {uitgeklapt && heeftDetails && (
        <div className="grid gap-[10px] p-[10px_11px_12px] border-t border-solid border-t-border">
          {invoer && (
            <div className="grid gap-[4px]">
              <span className="text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3">Invoer</span>
              <pre className="m-0 py-[9px] px-[11px] overflow-x-auto max-h-[260px] rounded-xs bg-surface-2 font-mono text-[12px] leading-[1.6] text-text-2">{invoer}</pre>
            </div>
          )}
          {error ? (
            <div className="grid gap-[4px]">
              <span className="text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3">Fout</span>
              <p className="m-0 text-[13px] text-red">{error}</p>
            </div>
          ) : (
            uitvoer && (
              <div className="grid gap-[4px]">
                <span className="text-[10.5px] font-[650] tracking-[.07em] uppercase text-text-3">Resultaat</span>
                <pre className="m-0 py-[9px] px-[11px] overflow-x-auto max-h-[260px] rounded-xs bg-surface-2 font-mono text-[12px] leading-[1.6] text-text-2">{uitvoer}</pre>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
});

export interface ApprovalCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onSelect"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Regeltjes met wat er precies gaat gebeuren. */
  details?: Array<{ label: React.ReactNode; value: React.ReactNode }>;
  icon?: IconName;
  tone?: "accent" | "amber" | "red";
  onApprove?: (always: boolean) => void;
  onDeny?: () => void;
  approveLabel?: string;
  denyLabel?: string;
  /** Vinkje "altijd toestaan" bij de goedkeuring. */
  allowAlways?: boolean;
  alwaysLabel?: string;
  /** Uitkomst tonen in plaats van de knoppen. */
  decision?: "approved" | "denied" | null;
  disabled?: boolean;
}

/**
 * ApprovalCard — vraagt toestemming voor één handeling, met de details erbij
 * zodat je weet waar je ja op zegt.
 */
export const ApprovalCard = React.forwardRef<HTMLDivElement, ApprovalCardProps>(function ApprovalCard(
  {
    title,
    description,
    details,
    icon = "shield",
    tone = "amber",
    onApprove,
    onDeny,
    approveLabel = "Toestaan",
    denyLabel = "Weigeren",
    allowAlways,
    alwaysLabel = "Altijd toestaan",
    decision,
    disabled,
    className,
    ...rest
  },
  ref
) {
  const [altijd, setAltijd] = React.useState(false);

  return (
    <div ref={ref} className={cn("ui-approval grid gap-[12px] p-[14px] border border-border rounded-md bg-surface border-s-[3px] border-solid border-s-amber data-[tone=accent]:border-s-accent data-[tone=red]:border-s-red", className)} data-tone={tone} role="group" {...rest}>
      <div className="flex items-start gap-[10px]">
        <span className="grid place-items-center flex-none w-[30px] h-[30px] rounded-sm bg-[color:color-mix(in_oklab,_var(--amber)_15%,_transparent)] text-amber [.ui-approval[data-tone='accent']_&]:bg-[color:color-mix(in_oklab,_var(--accent)_15%,_transparent)] [.ui-approval[data-tone='accent']_&]:text-accent [.ui-approval[data-tone='red']_&]:bg-[color:color-mix(in_oklab,_var(--red)_15%,_transparent)] [.ui-approval[data-tone='red']_&]:text-red">
          <Icon name={icon} size={16} />
        </span>
        <div className="grid gap-[3px]">
          <p className="m-0 text-sm font-[650] text-text">{title}</p>
          {description && <p className="m-0 text-[13px] text-text-3 leading-[1.55]">{description}</p>}
        </div>
      </div>

      {details && details.length > 0 && (
        <dl className="grid gap-[6px] m-0 py-[10px] px-[12px] rounded-sm bg-surface-2">
          {details.map((regel, index) => (
            <div className="flex items-baseline gap-[12px] justify-between [&_dt]:text-[12.5px] [&_dt]:text-text-3 [&_dd]:m-0 [&_dd]:text-[12.5px] [&_dd]:text-text [&_dd]:font-mono [&_dd]:overflow-hidden [&_dd]:text-ellipsis [&_dd]:whitespace-nowrap" key={index}>
              <dt>{regel.label}</dt>
              <dd>{regel.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {decision ? (
        <p className="flex items-center gap-[7px] m-0 text-sm font-semibold data-[decision=approved]:text-green data-[decision=denied]:text-text-3" data-decision={decision}>
          <Icon name={decision === "approved" ? "checkCircle" : "xCircle"} size={15} />
          {decision === "approved" ? "Toegestaan" : "Geweigerd"}
        </p>
      ) : (
        <div className="flex items-center justify-end gap-[8px] flex-wrap">
          {allowAlways && (
            <label className="flex items-center gap-[6px] me-auto text-[12.5px] text-text-3 cursor-pointer">
              <input type="checkbox" checked={altijd} onChange={(e) => setAltijd(e.target.checked)} />
              {alwaysLabel}
            </label>
          )}
          <button
            type="button"
            className="h-[32px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-2 [&:hover:not(:disabled)]:text-text data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover [&[data-primary]:hover:not(:disabled)]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed"
            onClick={onDeny}
            disabled={disabled}
          >
            {denyLabel}
          </button>
          <button
            type="button"
            className="h-[32px] py-0 px-[14px] border border-solid border-border-strong rounded-sm bg-surface text-text-2 text-sm font-semibold cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] [&:hover:not(:disabled)]:bg-surface-2 [&:hover:not(:disabled)]:text-text data-[primary]:bg-accent data-[primary]:border-accent data-[primary]:text-accent-fg [&[data-primary]:hover:not(:disabled)]:bg-accent-hover [&[data-primary]:hover:not(:disabled)]:text-accent-fg focus-visible:outline-none focus-visible:shadow-ring disabled:opacity-[.5] disabled:cursor-not-allowed"
            data-primary=""
            onClick={() => onApprove?.(altijd)}
            disabled={disabled}
          >
            {approveLabel}
          </button>
        </div>
      )}
    </div>
  );
});
