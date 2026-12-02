"use client";
import * as React from "react";
import { cn } from "./tw";
import { useFieldProps } from "./field";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** Groeit automatisch mee met de inhoud. */
  autoResize?: boolean;
  /** Hoogste aantal regels voordat het veld gaat scrollen; werkt met autoResize. */
  maxRows?: number;
  /** Teller rechtsonder; heeft maxLength nodig om een grens te tonen. */
  counter?: boolean;
  /** Knoppen linksonder in het veld, bv. emoji of een bijlage. */
  toolbar?: React.ReactNode;
  /** Dun balkje dat meeloopt met de teller. */
  progress?: boolean;
}

/**
 * Textarea — meerregelig tekstveld. Groeit desgewenst mee tot `maxRows`, en
 * toont een teller met balkje zodra je de grens nadert.
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, autoResize, maxRows, counter, toolbar, progress, className, onInput, rows = 4, ...props },
  ref
) {
  const inner = React.useRef<HTMLTextAreaElement | null>(null);
  const merged = useFieldProps(props as Parameters<typeof useFieldProps>[0]) as TextareaProps;
  const { invalid: isInvalid, ...rest } = { ...merged, invalid: invalid ?? merged.invalid };

  const resize = React.useCallback(() => {
    const node = inner.current;
    if (!node || !autoResize) return;
    node.style.height = "auto";
    if (maxRows) {
      /* Eerst terug naar auto meten, dan aftoppen: anders krimpt het veld nooit. */
      const regel = parseFloat(getComputedStyle(node).lineHeight) || 20;
      const rand = node.offsetHeight - node.clientHeight;
      node.style.height = `${Math.min(node.scrollHeight, regel * maxRows + rand)}px`;
    } else {
      node.style.height = `${node.scrollHeight}px`;
    }
  }, [autoResize, maxRows]);

  React.useEffect(resize, [resize, rest.value]);

  const lengte = typeof rest.value === "string" ? rest.value.length : undefined;
  const grens = typeof rest.maxLength === "number" ? rest.maxLength : undefined;
  const heeftVoet = Boolean(toolbar || (counter && lengte !== undefined));
  const deel = lengte !== undefined && grens ? Math.min(lengte / grens, 1) : 0;
  const over = grens !== undefined && lengte !== undefined && lengte > grens;

  const veld = (
    <textarea
      ref={(node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
      }}
      rows={rows}
      className={cn("w-full p-[calc(11px_*_var(--density))_13px] min-h-[calc(88px_*_var(--density))] bg-surface text-text border border-solid border-border-strong rounded-sm text-base leading-[1.55] [resize:vertical] outline-none [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] placeholder:text-text-3 [&:hover:not(:disabled):not(:focus)]:border-text-3 focus:border-accent focus:shadow-ring disabled:bg-surface-3 disabled:text-text-2 disabled:cursor-not-allowed [.ui-textarea-wrap_&]:border-0 [.ui-textarea-wrap_&]:bg-transparent [.ui-textarea-wrap_&]:shadow-none [.ui-textarea-wrap_&]:min-h-[calc(72px_*_var(--density))] [.ui-textarea-wrap_&]:pb-[4px] [.ui-textarea-wrap_&]:focus:shadow-none", isInvalid && "border-red focus:border-red focus:shadow-ring-red", className)}
      aria-invalid={isInvalid || undefined}
      onInput={(event) => {
        resize();
        onInput?.(event);
      }}
      {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
    />
  );

  if (!heeftVoet) return veld;

  return (
    <div className={cn("ui-textarea-wrap relative w-full border border-solid border-border-strong rounded-sm bg-surface [transition:border-color_var(--dur-fast),_box-shadow_var(--dur-fast)] focus-within:border-accent focus-within:shadow-ring", isInvalid && "border-red focus-within:border-red focus-within:shadow-ring-red")}>
      {veld}
      {progress && grens !== undefined && (
        <span className="block h-[2px] my-0 mx-[13px] rounded-full bg-surface-3 overflow-hidden [&>span]:block [&>span]:h-full [&>span]:bg-accent [&>span]:[transition:width_var(--dur-fast)_linear,_background_var(--dur-fast)] [&>span[data-over]]:bg-red" aria-hidden="true">
          <span style={{ width: `${deel * 100}%` }} data-over={over ? "" : undefined} />
        </span>
      )}
      <div className="flex items-center justify-between gap-[10px] p-[7px_11px_9px]">
        <div className="flex items-center gap-[4px] text-text-3">{toolbar}</div>
        {counter && lengte !== undefined && (
          <span className="text-[12px] text-text-3 tabular-nums data-[over]:text-red data-[over]:font-[650]" data-over={over ? "" : undefined}>
            {lengte}
            {grens !== undefined ? `/${grens}` : ""}
          </span>
        )}
      </div>
    </div>
  );
});
