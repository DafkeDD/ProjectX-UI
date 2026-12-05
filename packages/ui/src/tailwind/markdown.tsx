import * as React from "react";
import { cn } from "./tw";
import { CodeBlock } from "./code-block";
import { parseMarkdown, type MarkdownBlock, type MarkdownInline, type MarkdownAlign } from "../lib/markdown-parser";

export { parseMarkdown, parseFrontmatter, getHeadings, markdownToText, slugify } from "../lib/markdown-parser";
export type {
  MarkdownBlock,
  MarkdownInline,
  MarkdownHeading,
  MarkdownDocument,
  MarkdownListItem,
  MarkdownAlign,
} from "../lib/markdown-parser";

export interface MarkdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** De Markdown-tekst. Frontmatter bovenaan (--- … ---) wordt overgeslagen. */
  source: string;
  /** Elke kop wordt een link naar zichzelf (#id), handig om te delen. */
  anchors?: boolean;
  /** Links naar een andere site (http/https) openen in een nieuw tabblad. */
  externalNewTab?: boolean;
  /** Schuift de kopniveaus op: 1 maakt van # een <h2>, van ## een <h3> … (max. h6). */
  headingOffset?: number;
  /** Past elke link en afbeelding aan, bv. relatieve paden naar je eigen map. */
  resolveUrl?: (url: string, kind: "link" | "image") => string;
  /** Regelnummers in de codeblokken. */
  codeLineNumbers?: boolean;
  /** Naam van de kopieerknop in codeblokken, voor andere talen. */
  copyLabel?: string;
  /** Naam van de kopieerknop net na het kopiëren. */
  copiedLabel?: string;
}

/** Alleen veilige adressen: geen javascript:, vbscript: of data: (behalve data:image bij afbeeldingen). */
function veilig(url: string, kind: "link" | "image") {
  const schoon = url.replace(/[\u0000- ]/g, "").toLowerCase();
  if (/^(javascript|vbscript|file):/.test(schoon)) return undefined;
  if (schoon.startsWith("data:") && !(kind === "image" && /^data:image\/(png|gif|jpe?g|webp|avif|svg\+xml)[;,]/.test(schoon)))
    return undefined;
  return url;
}

const extern = (href: string) => /^(https?:)?\/\//i.test(href);

const KOPPEN = {
  1: "text-text font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[28px] tracking-[-.025em] mt-[40px]",
  2: "text-text font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[21px] tracking-[-.02em] mt-[44px]",
  3: "text-text font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[16px] mt-[28px]",
  4: "text-text font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[15px] mt-[24px]",
  5: "text-text font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[14px] mt-[20px]",
  6: "font-[650] leading-[1.3] m-0 [scroll-margin-top:80px] text-[13px] mt-[20px] text-text-3 uppercase tracking-[.04em]",
} as const;

const ALIGN: Record<string, React.CSSProperties> = {
  left: { textAlign: "left" },
  center: { textAlign: "center" },
  right: { textAlign: "right" },
};
const uitlijning = (align: MarkdownAlign) => (align ? ALIGN[align] : undefined);

/** Talen die we niet kleuren: gewone tekst. */
const PLATTE_TALEN = new Set(["", "text", "txt", "plain", "plaintext"]);

type Opties = Required<Pick<MarkdownProps, "anchors" | "externalNewTab" | "headingOffset">> &
  Pick<MarkdownProps, "resolveUrl" | "codeLineNumbers" | "copyLabel" | "copiedLabel">;

function heeftLink(nodes: MarkdownInline[]): boolean {
  return nodes.some((node) => node.type === "link" || ("children" in node && heeftLink(node.children)));
}

function Afbeelding({ node, opties }: { node: Extract<MarkdownInline, { type: "image" }>; opties: Opties }) {
  const src = veilig(opties.resolveUrl ? opties.resolveUrl(node.src, "image") : node.src, "image");
  return (
    <img
      className="block max-w-full h-auto border border-solid border-border rounded-md shadow-sm"
      src={src}
      alt={node.alt}
      title={node.title}
      loading="lazy"
      decoding="async"
    />
  );
}

function Inline({ nodes, opties }: { nodes: MarkdownInline[]; opties: Opties }) {
  return (
    <>
      {nodes.map((node, i) => {
        switch (node.type) {
          case "text":
            return node.value;
          case "break":
            return <br key={i} />;
          case "code":
            return (
              <code
                key={i}
                className="font-mono text-[.88em] py-[2px] px-[5px] bg-surface-3 border border-solid border-border rounded-[5px] text-text [overflow-wrap:anywhere]"
              >
                {node.value}
              </code>
            );
          case "strong":
            return (
              <strong key={i} className="text-text font-[650]">
                <Inline nodes={node.children} opties={opties} />
              </strong>
            );
          case "em":
            return (
              <em key={i}>
                <Inline nodes={node.children} opties={opties} />
              </em>
            );
          case "del":
            return (
              <del key={i}>
                <Inline nodes={node.children} opties={opties} />
              </del>
            );
          case "image":
            return <Afbeelding key={i} node={node} opties={opties} />;
          case "link": {
            const href = veilig(opties.resolveUrl ? opties.resolveUrl(node.href, "link") : node.href, "link");
            const nieuw = opties.externalNewTab && href !== undefined && extern(href);
            return (
              <a
                key={i}
                className="text-accent [text-decoration:underline] [text-underline-offset:3px] hover:text-accent-hover focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-xs"
                href={href}
                title={node.title}
                target={nieuw ? "_blank" : undefined}
                rel={nieuw ? "noopener noreferrer" : undefined}
              >
                <Inline nodes={node.children} opties={opties} />
              </a>
            );
          }
        }
      })}
    </>
  );
}

/** Een alinea met enkel een afbeelding wordt een figuur; met titel krijgt ze een onderschrift. */
function alleenAfbeelding(nodes: MarkdownInline[]) {
  const echt = nodes.filter((node) => !(node.type === "text" && node.value.trim() === ""));
  return echt.length === 1 && echt[0].type === "image" ? echt[0] : null;
}

function Blokken({ blocks, opties, tight }: { blocks: MarkdownBlock[]; opties: Opties; tight?: boolean }) {
  return (
    <>
      {blocks.map((blok, i) => {
        switch (blok.type) {
          case "heading": {
            const niveau = Math.min(6, blok.level + opties.headingOffset) as keyof typeof KOPPEN;
            const Tag = `h${niveau}` as const;
            const inhoud = <Inline nodes={blok.children} opties={opties} />;
            return (
              <Tag key={i} id={blok.id} className={KOPPEN[niveau]}>
                {opties.anchors && !heeftLink(blok.children) ? (
                  <a
                    className="text-[color:inherit] no-underline hover:after:content-['_#'] hover:after:text-text-3 focus-visible:outline-none focus-visible:shadow-ring focus-visible:rounded-xs"
                    href={`#${blok.id}`}
                  >
                    {inhoud}
                  </a>
                ) : (
                  inhoud
                )}
              </Tag>
            );
          }
          case "paragraph": {
            const beeld = alleenAfbeelding(blok.children);
            if (beeld)
              return (
                <figure key={i} className="m-[18px_0_0]">
                  <Afbeelding node={beeld} opties={opties} />
                  {beeld.title && <figcaption className="mt-[8px] text-center text-[13px] text-text-3">{beeld.title}</figcaption>}
                </figure>
              );
            // In een compacte lijst geen <p>: zo staan de items dicht bij elkaar.
            if (tight) return <Inline key={i} nodes={blok.children} opties={opties} />;
            return (
              <p key={i} className="m-[12px_0_0] [.ui-markdown-li>&]:first:mt-0">
                <Inline nodes={blok.children} opties={opties} />
              </p>
            );
          }
          case "code":
            return (
              <CodeBlock
                key={i}
                className="mt-[14px]"
                code={blok.code}
                language={blok.lang || undefined}
                plain={PLATTE_TALEN.has(blok.lang.toLowerCase())}
                lineNumbers={opties.codeLineNumbers}
                copyLabel={opties.copyLabel}
                copiedLabel={opties.copiedLabel}
              />
            );
          case "list": {
            const Tag = blok.ordered ? "ol" : "ul";
            return (
              <Tag
                key={i}
                className={cn(
                  "m-[12px_0_0] ps-[22px] grid gap-[6px] [.ui-markdown-li>&]:mt-[6px]",
                  blok.ordered ? "list-decimal" : "list-disc [.ui-markdown-li>&]:list-[circle]"
                )}
                start={blok.ordered && blok.start !== 1 ? blok.start : undefined}
              >
                {blok.items.map((item, k) => (
                  <li
                    key={k}
                    className={cn("ui-markdown-li marker:text-text-3", item.checked !== null && "list-none")}
                    data-checked={item.checked === null ? undefined : String(item.checked)}
                  >
                    {item.checked !== null && (
                      <input
                        type="checkbox"
                        className="m-[0_6px_0_-20px] [vertical-align:-2px] [accent-color:var(--accent)]"
                        checked={item.checked}
                        disabled
                        readOnly
                      />
                    )}
                    <Blokken blocks={item.children} opties={opties} tight={blok.tight} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "blockquote":
            return (
              <blockquote
                key={i}
                className="m-[16px_0_0] py-[12px] px-[16px] border-s-[3px] border-solid border-s-accent bg-accent-tint rounded-sm text-text-2 [&>:first-child]:mt-0"
              >
                <Blokken blocks={blok.children} opties={opties} />
              </blockquote>
            );
          case "table":
            return (
              <div key={i} className="mt-[16px] overflow-x-auto">
                <table className="[border-collapse:collapse] w-full text-[14px]">
                  <thead>
                    <tr>
                      {blok.head.map((cel, k) => (
                        <th
                          key={k}
                          className="border border-solid border-border py-[8px] px-[10px] text-start [vertical-align:top] bg-surface-2 text-text font-semibold"
                          style={uitlijning(blok.align[k])}
                        >
                          <Inline nodes={cel} opties={opties} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {blok.rows.length > 0 && (
                    <tbody>
                      {blok.rows.map((rij, r) => (
                        <tr key={r}>
                          {rij.map((cel, k) => (
                            <td
                              key={k}
                              className="border border-solid border-border py-[8px] px-[10px] text-start [vertical-align:top]"
                              style={uitlijning(blok.align[k])}
                            >
                              <Inline nodes={cel} opties={opties} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  )}
                </table>
              </div>
            );
          case "hr":
            return <hr key={i} className="m-[32px_0_0] border-0 border-t border-solid border-t-border" />;
        }
      })}
    </>
  );
}

/**
 * Markdown — zet Markdown om naar opgemaakte inhoud in de stijl van ProjectX UI:
 * koppen met id (voor een inhoudstafel), lijsten, tabellen, citaten, links,
 * afbeeldingen met onderschrift en codeblokken via CodeBlock (kleuren + kopieerknop).
 *
 * Werkt als servercomponent (geen "use client", geen hooks): ideaal voor een
 * docs-site die .md-bestanden leest. Ruwe HTML in de tekst wordt gewone tekst.
 * De koppen voor een inhoudstafel haal je met getHeadings(source).
 */
export const Markdown = React.forwardRef<HTMLDivElement, MarkdownProps>(function Markdown(
  {
    source,
    anchors = true,
    externalNewTab = true,
    headingOffset = 0,
    resolveUrl,
    codeLineNumbers,
    copyLabel,
    copiedLabel,
    className,
    ...rest
  },
  ref
) {
  const { blocks } = parseMarkdown(source);
  const opties: Opties = {
    anchors,
    externalNewTab,
    headingOffset,
    resolveUrl,
    codeLineNumbers,
    copyLabel,
    copiedLabel,
  };
  return (
    <div
      ref={ref}
      className={cn("text-[15px] leading-[1.7] text-text-2 [overflow-wrap:break-word] [&>:first-child]:mt-0", className)}
      {...rest}
    >
      <Blokken blocks={blocks} opties={opties} />
    </div>
  );
});
