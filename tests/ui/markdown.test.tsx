/**
 * Markdown: eigen parser (geen dependency) en het component dat hem rendert,
 * in de plain-CSS- en de Tailwind-versie.
 */
import * as React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { getHeadings, markdownToText, parseFrontmatter, parseMarkdown, slugify } from "../../packages/ui/src/lib/markdown-parser";
import * as Css from "../../packages/ui/src/components/markdown";
import * as Tw from "../../packages/ui/src/tailwind/markdown";

const PAGINA = `---
title: Installeren
description: "Zo zet je de CLI op je pc."
---

# Installeren

Een **vette** en *schuine* zin met \`npx projectx\` en een [link](https://github.com/DafkeDD "GitHub").
Tweede regel van dezelfde alinea, en een [interne link](/projectx-cli/stijl).

## Wat je krijgt

- Next.js
- Tailwind
  - genest
- [x] klaar

1. Eerst
2. Dan

## Wat je krijgt

> Let op: \`--allow-git=all\` is nodig.

| Optie | Standaard |
| :---- | --------: |
| \`--yes\` | nee |

![Het startscherm](/screenshots/start.png "Het startscherm van de wizard")

\`\`\`bash
npx github:DafkeDD/ProjectX-CLI
\`\`\`

### Één ding {#eigen-id}
`;

describe("parseFrontmatter", () => {
  it("leest de velden en haalt aanhalingstekens weg", () => {
    const { data, content } = parseFrontmatter(PAGINA);
    expect(data).toEqual({ title: "Installeren", description: "Zo zet je de CLI op je pc." });
    expect(content.startsWith("\n# Installeren")).toBe(true);
  });

  it("laat tekst zonder frontmatter ongemoeid", () => {
    expect(parseFrontmatter("# Hallo")).toEqual({ data: {}, content: "# Hallo" });
  });
});

describe("slugify en koppen", () => {
  it("maakt ids zonder accenten en leestekens", () => {
    expect(slugify("Wat je krijgt?")).toBe("wat-je-krijgt");
    expect(slugify("Één ding")).toBe("een-ding");
  });

  it("geeft dubbele koppen een volgnummer en respecteert {#eigen-id}", () => {
    const koppen = parseMarkdown(PAGINA).headings;
    expect(koppen.map((kop) => kop.id)).toEqual(["installeren", "wat-je-krijgt", "wat-je-krijgt-1", "eigen-id"]);
    expect(koppen[3]).toEqual({ id: "eigen-id", text: "Één ding", level: 3 });
  });

  it("getHeadings geeft standaard niveau 2 en 3 (voor een inhoudstafel)", () => {
    expect(getHeadings(PAGINA).map((kop) => kop.level)).toEqual([2, 2, 3]);
    expect(getHeadings(PAGINA, [1])).toEqual([{ id: "installeren", text: "Installeren", level: 1 }]);
  });

  it("kent ook onderlijnde koppen (=== en ---)", () => {
    const { blocks } = parseMarkdown("Titel\n=====\n\nOndertitel\n---");
    expect(blocks.map((b) => b.type === "heading" && b.level)).toEqual([1, 2]);
  });
});

describe("parser", () => {
  it("herkent nadruk, code en links zonder ze door elkaar te halen", () => {
    const [alinea] = parseMarkdown("**vet `*geen nadruk*`** en snake_case_naam en *a **b** c*").blocks;
    expect(alinea).toMatchObject({ type: "paragraph" });
    const kinderen = alinea.type === "paragraph" ? alinea.children : [];
    expect(kinderen[0]).toEqual({
      type: "strong",
      children: [
        { type: "text", value: "vet " },
        { type: "code", value: "*geen nadruk*" },
      ],
    });
    expect(kinderen[1]).toEqual({ type: "text", value: " en snake_case_naam en " });
    expect(kinderen[2]).toMatchObject({ type: "em" });
  });

  it("geneste lijsten, takenlijst en startnummer", () => {
    const { blocks } = parseMarkdown("3. drie\n4. vier\n\n- a\n  - b\n- [ ] taak");
    expect(blocks[0]).toMatchObject({ type: "list", ordered: true, start: 3 });
    const lijst = blocks[1];
    expect(lijst).toMatchObject({ type: "list", ordered: false, tight: true });
    if (lijst.type !== "list") return;
    expect(lijst.items[0].children[1]).toMatchObject({ type: "list" });
    expect(lijst.items[1].checked).toBe(false);
  });

  it("een lege regel tussen items maakt de lijst los", () => {
    expect(parseMarkdown("- a\n\n- b").blocks[0]).toMatchObject({ type: "list", tight: false });
  });

  it("tabellen met uitlijning, en \\| in een cel", () => {
    const [tabel] = parseMarkdown("| a | b | c |\n|:--|:-:|--:|\n| x \\| y | 2 | 3 |").blocks;
    expect(tabel).toMatchObject({ type: "table", align: ["left", "center", "right"] });
    if (tabel.type === "table") expect(tabel.rows[0][0]).toEqual([{ type: "text", value: "x | y" }]);
  });

  it("codeblokken houden hun inhoud letterlijk, ook met ~~~ en inspringing", () => {
    const { blocks } = parseMarkdown("~~~ts titel\nconst a = 1;\n\n  b\n~~~\n\n    ingesprongen");
    expect(blocks[0]).toEqual({ type: "code", lang: "ts", meta: "titel", code: "const a = 1;\n\n  b" });
    expect(blocks[1]).toEqual({ type: "code", lang: "", meta: "", code: "ingesprongen" });
  });

  it("referentielinks en autolinks", () => {
    const [alinea] = parseMarkdown(
      "Zie [de docs][d], <https://x.be> en https://dafkedd.be.\n\n[d]: https://docs.dafkedd.be"
    ).blocks;
    const links = alinea.type === "paragraph" ? alinea.children.filter((n) => n.type === "link") : [];
    expect(links.map((l) => l.type === "link" && l.href)).toEqual([
      "https://docs.dafkedd.be",
      "https://x.be",
      "https://dafkedd.be",
    ]);
  });

  it("ruwe HTML blijft tekst", () => {
    expect(markdownToText("<script>alert(1)</script>")).toBe("<script>alert(1)</script>");
  });

  it("markdownToText geeft de leesbare tekst zonder frontmatter (voor een zoekindex)", () => {
    const tekst = markdownToText(PAGINA);
    expect(tekst).not.toContain("description");
    expect(tekst).toContain("Een vette en schuine zin met npx projectx en een link.");
    expect(tekst).toContain("npx github:DafkeDD/ProjectX-CLI");
  });
});

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("Markdown (%s)", (_, M) => {
  it("rendert koppen met id en een anker naar zichzelf", () => {
    render(<M.Markdown source={PAGINA} />);
    const kop = screen.getAllByRole("heading", { level: 2, name: "Wat je krijgt" })[0];
    expect(kop.id).toBe("wat-je-krijgt");
    expect(within(kop).getByRole("link").getAttribute("href")).toBe("#wat-je-krijgt");
    expect(screen.queryByText("title: Installeren")).toBeNull();
  });

  it("externe links openen in een nieuw tabblad, interne niet", () => {
    render(<M.Markdown source={PAGINA} />);
    const extern = screen.getByRole("link", { name: "link" });
    expect(extern.getAttribute("target")).toBe("_blank");
    expect(extern.getAttribute("rel")).toBe("noopener noreferrer");
    expect(extern.getAttribute("title")).toBe("GitHub");
    expect(screen.getByRole("link", { name: "interne link" }).hasAttribute("target")).toBe(false);
  });

  it("externalNewTab={false} laat externe links in hetzelfde tabblad", () => {
    render(<M.Markdown source="[x](https://x.be)" externalNewTab={false} />);
    expect(screen.getByRole("link", { name: "x" }).hasAttribute("target")).toBe(false);
  });

  it("afbeelding met titel wordt een figuur met onderschrift", () => {
    const { container } = render(<M.Markdown source={PAGINA} />);
    const beeld = screen.getByRole("img", { name: "Het startscherm" });
    expect(beeld.getAttribute("loading")).toBe("lazy");
    const figuur = beeld.closest("figure")!;
    expect(figuur.querySelector("figcaption")!.textContent).toBe("Het startscherm van de wizard");
    // Geen <figure> binnen een <p>: dat is ongeldige HTML (en geeft hydratatiefouten).
    expect(container.querySelector("p figure")).toBeNull();
  });

  it("lijsten, takenlijst, citaat en tabel", () => {
    render(<M.Markdown source={PAGINA} />);
    expect(screen.getAllByRole("list")).toHaveLength(3);
    const taak = screen.getByRole("checkbox") as HTMLInputElement;
    expect(taak.checked).toBe(true);
    expect(taak.disabled).toBe(true);
    expect(screen.getByText(/Let op:/).closest("blockquote")).not.toBeNull();
    const tabel = screen.getByRole("table");
    expect(within(tabel).getByRole("columnheader", { name: "Standaard" }).style.textAlign).toBe("right");
    expect(within(tabel).getByRole("cell", { name: "--yes" })).toBeTruthy();
  });

  it("codeblokken gaan via CodeBlock, met vertaalbare kopieerknop", () => {
    render(<M.Markdown source={PAGINA} copyLabel="Copy code" />);
    expect(screen.getByText("bash")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy();
  });

  it("headingOffset schuift de niveaus op en anchors={false} laat de link weg", () => {
    render(<M.Markdown source="# Titel" headingOffset={1} anchors={false} />);
    const kop = screen.getByRole("heading", { level: 2, name: "Titel" });
    expect(within(kop).queryByRole("link")).toBeNull();
  });

  it("resolveUrl past links en afbeeldingen aan", () => {
    render(<M.Markdown source={"![a](start.png)\n\n[b](uitleg)"} resolveUrl={(url, kind) => `/${kind}/${url}`} />);
    expect(screen.getByRole("img", { name: "a" }).getAttribute("src")).toBe("/image/start.png");
    expect(screen.getByRole("link", { name: "b" }).getAttribute("href")).toBe("/link/uitleg");
  });

  it("javascript:-links krijgen geen href, ruwe HTML wordt geen element", () => {
    const { container } = render(<M.Markdown source={"[klik](javascript:alert(1))\n\n<img src=x onerror=alert(1)>"} />);
    expect(container.querySelector("a")!.hasAttribute("href")).toBe(false);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeTruthy();
  });

  it("rendert op de server (geen hooks, geen 'use client')", () => {
    const html = renderToStaticMarkup(<M.Markdown source={PAGINA} />);
    expect(html).toContain('<h2 id="wat-je-krijgt"');
    expect(html).toContain("<figcaption");
  });

  it("geeft className en ref door", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<M.Markdown ref={ref} source="tekst" className="extra" />);
    expect(ref.current!.className).toContain("extra");
  });
});

it("het component staat niet op 'use client' (bruikbaar als servercomponent)", () => {
  for (const pad of ["components/markdown.tsx", "tailwind/markdown.tsx", "lib/markdown-parser.ts"]) {
    const code = readFileSync(join(__dirname, "../../packages/ui/src", pad), "utf8");
    expect(code, pad).not.toMatch(/^["']use client["']/m);
  }
});
