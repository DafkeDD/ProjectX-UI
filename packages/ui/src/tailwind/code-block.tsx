"use client";
import * as React from "react";
import { cn } from "./tw";
import { Icon } from "../icons/icon";
import { useCopyToClipboard } from "../lib/hooks";

const SLEUTELWOORDEN = new Set([
  "import", "from", "export", "default", "function", "return", "const", "let", "var", "if", "else",
  "type", "interface", "await", "async", "new", "class", "extends", "try", "catch", "throw", "for",
  "while", "switch", "case", "break", "continue", "true", "false", "null", "undefined",
]);

/**
 * Eén reguliere expressie, één doorgang: zo kan een token nooit binnen de HTML
 * van een eerder token belanden. Volgorde = voorrang.
 */
const TOKENS =
  /(\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*|(?<![^\s])#\s[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(<\/?)([A-Z][\w.]*)|\b([A-Za-z_]\w*)\b|\b(\d+(?:\.\d+)?)\b/g;

const escape = (waarde: string) =>
  waarde.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Kleine eigen highlighter: genoeg voor TSX-, CSS- en shellvoorbeelden, nul dependencies. */
export function highlightCode(code: string): string {
  let uit = "";
  let laatste = 0;
  for (const match of code.matchAll(TOKENS)) {
    const [geheel, commentaar, tekst, tagOpen, tagNaam, woord, getal] = match;
    uit += escape(code.slice(laatste, match.index));
    laatste = match.index! + geheel.length;

    if (commentaar) uit += `<span class="text-text-3 [font-style:italic]">${escape(commentaar)}</span>`;
    else if (tekst) uit += `<span class="text-green">${escape(tekst)}</span>`;
    else if (tagNaam) uit += `${escape(tagOpen)}<span class="text-blue">${tagNaam}</span>`;
    else if (woord) uit += SLEUTELWOORDEN.has(woord) ? `<span class="text-violet">${woord}</span>` : woord;
    else if (getal) uit += `<span class="text-amber">${getal}</span>`;
    else uit += escape(geheel);
  }
  return uit + escape(code.slice(laatste));
}

export interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  code: string;
  /** Label linksboven, bv. "tsx" of een bestandsnaam. */
  language?: React.ReactNode;
  /** Kopieerknop rechtsboven. */
  copyable?: boolean;
  /** Regelnummers in de kantlijn. */
  lineNumbers?: boolean;
  /** Regels die je wil oplichten, 1-gebaseerd. */
  highlightLines?: number[];
  /** Lange regels afbreken in plaats van horizontaal scrollen. */
  wrap?: boolean;
  /** Maximale hoogte in pixels; daarboven scrollt het blok. */
  maxHeight?: number;
  /** Kleuring uitzetten voor tekst die geen code is. */
  plain?: boolean;
  /** Toegankelijke naam van de kopieerknop, voor andere talen. */
  copyLabel?: string;
  /** Toegankelijke naam van de kopieerknop net na het kopiëren. */
  copiedLabel?: string;
}

export interface CodeProps extends React.HTMLAttributes<HTMLElement> {}

/** Code — losse code binnen een zin. */
export const Code = React.forwardRef<HTMLElement, CodeProps>(function Code(
  { className, ...rest },
  ref
) {
  return <code ref={ref} className={cn("font-mono text-[.88em] py-[2px] px-[5px] bg-surface-3 border border-solid border-border rounded-[5px] text-text", className)} {...rest} />;
});

/**
 * CodeBlock — codeweergave met taallabel, kopieerknop, regelnummers en
 * oplichtende regels. De kleuring is een eigen highlighter, dus geen dependency.
 */
export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  {
    code,
    language,
    copyable = true,
    lineNumbers,
    highlightLines = [],
    wrap,
    maxHeight,
    plain,
    copyLabel = "Code kopiëren",
    copiedLabel = "Gekopieerd",
    className,
    ...rest
  },
  ref
) {
  const { copied, copy } = useCopyToClipboard();
  const regels = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);

  return (
    <div
      ref={ref}
      data-wrap={wrap ? "" : undefined}
      className={cn("ui-codeblock border border-solid border-border rounded-md bg-surface-2 overflow-hidden", className)}
      {...rest}
    >
      {(language || copyable) && (
        <div className="flex items-center gap-[8px] p-[6px_8px_6px_14px] border-b border-solid border-b-border bg-surface">
          {language && <span className="font-mono text-[11.5px] tracking-[.04em] lowercase text-text-3">{language}</span>}
          {copyable && (
            <button
              type="button"
              className="ms-auto grid place-items-center w-[28px] h-[28px] border-0 rounded-xs bg-transparent text-text-3 cursor-pointer [transition:background_var(--dur-fast),_color_var(--dur-fast)] hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-ring"
              aria-label={copied ? copiedLabel : copyLabel}
              onClick={() => void copy(code)}
            >
              <Icon name={copied ? "check" : "copy"} size={15} />
            </button>
          )}
        </div>
      )}

      <pre className="m-0 py-[14px] px-0 overflow-x-auto font-mono text-[12.5px] leading-[1.7] text-text-2 [tab-size:2] [&_code]:[font-size:inherit] [.ui-codeblock[data-wrap]_&]:[overflow-x:visible]" style={maxHeight ? { maxHeight, overflowY: "auto" } : undefined}>
        <code>
          {regels.map((regel, index) => (
            <span
              key={index}
              className="flex gap-[14px] px-[16px] data-[highlight]:bg-accent-tint data-[highlight]:shadow-[inset_2px_0_0_var(--accent)]"
              data-highlight={highlightLines.includes(index + 1) ? "" : undefined}
            >
              {lineNumbers && <span className="flex-none w-[1.6em] text-right text-text-3 select-none opacity-[.7]">{index + 1}</span>}
              <span
                className="[.ui-codeblock[data-wrap]_&]:whitespace-pre-wrap [.ui-codeblock[data-wrap]_&]:[overflow-wrap:anywhere] [white-space:pre]"
                dangerouslySetInnerHTML={{
                  __html: plain
                    ? escape(regel) || "&nbsp;"
                    : highlightCode(regel) || "&nbsp;",
                }}
              />
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
});
