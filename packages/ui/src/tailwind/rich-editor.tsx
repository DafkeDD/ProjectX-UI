"use client";
import * as React from "react";
import { cn } from "./tw";

export type RichEditorTool =
  | "bold"
  | "italic"
  | "underline"
  | "highlight"
  | "bulletList"
  | "orderedList"
  | "clear";

export interface RichEditorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Begininhoud als HTML. */
  defaultValue?: string;
  /** Inhoud van buitenaf sturen; wordt alleen toegepast als ze afwijkt van wat er staat. */
  value?: string;
  /** Roept bij elke wijziging de nieuwe HTML terug. */
  onValueChange?: (html: string) => void;
  /** Welke knoppen in de werkbalk staan, in deze volgorde. */
  tools?: RichEditorTool[];
  /** Vervangt de hele werkbalk. */
  toolbar?: React.ReactNode;
  /** Regel onder het tekstvak, bijvoorbeeld "gemaakt door … op …". */
  footer?: React.ReactNode;
  placeholder?: string;
  minHeight?: number;
  disabled?: boolean;
  /** Alleen lezen: geen werkbalk, geen cursor. */
  readOnly?: boolean;
  /** Plakt als platte tekst, zodat opmaak van elders niet meelift (standaard aan). */
  plainPaste?: boolean;
  invalid?: boolean;
}

const DEFAULT_TOOLS: RichEditorTool[] = [
  "bold",
  "italic",
  "underline",
  "highlight",
  "bulletList",
  "orderedList",
  "clear",
];

/** Label, commando en toetsomschrijving per knop. */
const TOOLS: Record<RichEditorTool, { command: string; value?: string; label: string; glyph: React.ReactNode }> = {
  bold: { command: "bold", label: "Vet", glyph: <b>B</b> },
  italic: { command: "italic", label: "Cursief", glyph: <i>I</i> },
  underline: { command: "underline", label: "Onderstreept", glyph: <u>U</u> },
  highlight: {
    command: "hiliteColor",
    value: "var(--amber-tint)",
    label: "Markeren",
    glyph: <span className="py-0 px-[3px] rounded-[3px] bg-amber-tint text-amber font-bold">A</span>,
  },
  bulletList: { command: "insertUnorderedList", label: "Opsomming", glyph: <span aria-hidden>•—</span> },
  orderedList: { command: "insertOrderedList", label: "Genummerde lijst", glyph: <span aria-hidden>1.</span> },
  clear: { command: "removeFormat", label: "Opmaak wissen", glyph: <span aria-hidden>Tx</span> },
};

/**
 * RichEditor — tekstvak met opmaakknoppen, gebouwd op contentEditable.
 *
 * Let op: de inhoud is HTML. Komt ze van een gebruiker en toon je ze elders,
 * saneer ze dan server-side voor je ze weer rendert.
 */
export const RichEditor = React.forwardRef<HTMLDivElement, RichEditorProps>(function RichEditor(
  {
    defaultValue,
    value,
    onValueChange,
    tools = DEFAULT_TOOLS,
    toolbar,
    footer,
    placeholder,
    minHeight = 130,
    disabled,
    readOnly,
    plainPaste = true,
    invalid,
    className,
    ...rest
  },
  ref
) {
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [active, setActive] = React.useState<Record<string, boolean>>({});
  const [empty, setEmpty] = React.useState(!(value ?? defaultValue));

  // Inhoud alleen schrijven als ze echt afwijkt — anders springt de cursor weg.
  React.useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const next = value ?? defaultValue ?? "";
    if (value === undefined && body.innerHTML !== "") return;
    if (body.innerHTML !== next) body.innerHTML = next;
    setEmpty(body.textContent?.trim() === "");
  }, [value, defaultValue]);

  const refresh = React.useCallback(() => {
    const body = bodyRef.current;
    if (!body) return;
    setEmpty(body.textContent?.trim() === "");
    onValueChange?.(body.innerHTML);
  }, [onValueChange]);

  // Knoppen laten oplichten zolang de selectie in dit tekstvak staat.
  React.useEffect(() => {
    if (readOnly || disabled) return;
    const update = () => {
      const body = bodyRef.current;
      const selection = typeof window !== "undefined" ? window.getSelection() : null;
      if (!body || !selection?.anchorNode || !body.contains(selection.anchorNode)) return;
      const state: Record<string, boolean> = {};
      for (const tool of tools) {
        try {
          state[tool] = document.queryCommandState(TOOLS[tool].command);
        } catch {
          state[tool] = false;
        }
      }
      setActive(state);
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, [tools, readOnly, disabled]);

  const run = (tool: RichEditorTool) => {
    const body = bodyRef.current;
    if (!body || disabled || readOnly) return;
    body.focus();
    const { command, value: commandValue } = TOOLS[tool];
    document.execCommand(command, false, commandValue);
    refresh();
  };

  const showToolbar = !readOnly && (toolbar ?? tools.length > 0);

  return (
    <div
      ref={ref}
      className={cn("flex flex-col bg-surface border border-solid border-border rounded-md overflow-hidden [transition:border-color_var(--dur)_var(--ease),_box-shadow_var(--dur)_var(--ease)] focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-tint)] data-[disabled]:opacity-[.6] data-[disabled]:bg-surface-2 data-[readonly]:bg-surface-2", invalid && "border-red focus-within:shadow-[0_0_0_3px_var(--red-tint)]", className)}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      {...rest}
    >
      {showToolbar &&
        (toolbar ?? (
          <div className="flex items-center gap-[2px] flex-wrap py-[6px] px-[8px] border-b border-solid border-b-border bg-surface-2" role="toolbar" aria-label="Opmaak">
            {tools.map((tool) => (
              <button
                key={tool}
                type="button"
                className="grid place-items-center min-w-[28px] h-[28px] py-0 px-[6px] border border-solid border-transparent rounded-sm bg-transparent text-text-2 text-[13px] leading-[1] cursor-pointer [transition:background_var(--dur)_var(--ease),_color_var(--dur)_var(--ease)] [&:hover:not(:disabled)]:bg-surface-3 [&:hover:not(:disabled)]:text-text data-[active]:bg-accent-tint data-[active]:text-accent data-[active]:border-accent-border disabled:cursor-not-allowed disabled:opacity-[.5] focus-visible:[outline:2px_solid_var(--accent)] focus-visible:outline-offset-[1px]"
                aria-label={TOOLS[tool].label}
                aria-pressed={active[tool] ? true : undefined}
                data-active={active[tool] ? "" : undefined}
                disabled={disabled}
                // Voorkomt dat het tekstvak de focus verliest bij het klikken.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(tool)}
              >
                {TOOLS[tool].glyph}
              </button>
            ))}
          </div>
        ))}

      <div
        ref={bodyRef}
        className="py-[12px] px-[14px] text-[14px] leading-[1.6] text-text overflow-y-auto outline-none data-[empty]:before:content-[attr(data-placeholder)] data-[empty]:before:text-text-3 data-[empty]:before:pointer-events-none [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_ul]:my-[6px] [&_ul]:mx-0 [&_ul]:pl-[22px] [&_ol]:my-[6px] [&_ol]:mx-0 [&_ol]:pl-[22px] [&_li]:my-[2px] [&_li]:mx-0 [&_a]:text-accent [&_a]:[text-decoration:underline]"
        style={{ minHeight }}
        contentEditable={!disabled && !readOnly}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-readonly={readOnly ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        data-placeholder={placeholder}
        data-empty={empty ? "" : undefined}
        onInput={refresh}
        onBlur={refresh}
        onPaste={
          plainPaste
            ? (event) => {
                event.preventDefault();
                const text = event.clipboardData.getData("text/plain");
                document.execCommand("insertText", false, text);
                refresh();
              }
            : undefined
        }
      />

      {footer && <div className="py-[8px] px-[14px] border-t border-solid border-t-border bg-surface-2 text-text-3 text-[12px]">{footer}</div>}
    </div>
  );
});
