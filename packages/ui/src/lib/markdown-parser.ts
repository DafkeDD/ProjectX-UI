/**
 * Eigen Markdown-parser voor het Markdown-component: geen dependency, geen HTML-strings.
 * Hij maakt een kleine boom (blokken met inline-stukjes) die het component naar
 * React-elementen omzet. Ruwe HTML in de Markdown wordt gewone tekst: zo kan een
 * .md-bestand nooit scripts of opmaak in de pagina smokkelen.
 *
 * Wat hij kent (CommonMark + de nuttigste GitHub-uitbreidingen):
 *  - frontmatter (--- key: waarde ---) bovenaan
 *  - koppen (# … ###### en onderlijnd met === of ---), met id; eigen id met {#mijn-id}
 *  - alinea's, harde regeleinden (twee spaties of \ op het einde)
 *  - lijsten (ook genest, genummerd met startnummer, takenlijst - [ ] / - [x])
 *  - citaten (ook genest), horizontale lijn, codeblokken (``` of ~~~ met taal, of 4 spaties)
 *  - tabellen met uitlijning (:--, :-:, --:)
 *  - **vet**, *cursief*, ~~doorstreept~~, `code`, links, afbeeldingen, <https://autolinks>,
 *    losse https://-adressen en referentielinks ([tekst][id] met [id]: url)
 */

export type MarkdownInline =
  | { type: "text"; value: string }
  | { type: "strong" | "em" | "del"; children: MarkdownInline[] }
  | { type: "code"; value: string }
  | { type: "link"; href: string; title?: string; children: MarkdownInline[] }
  | { type: "image"; src: string; alt: string; title?: string }
  | { type: "break" };

export type MarkdownAlign = "left" | "center" | "right" | null;

export interface MarkdownListItem {
  /** true/false bij een takenlijst (- [x] / - [ ]), anders null. */
  checked: boolean | null;
  children: MarkdownBlock[];
}

export type MarkdownBlock =
  | {
      type: "heading";
      level: 1 | 2 | 3 | 4 | 5 | 6;
      id: string;
      text: string;
      children: MarkdownInline[];
    }
  | { type: "paragraph"; children: MarkdownInline[] }
  | { type: "code"; lang: string; meta: string; code: string }
  | {
      type: "list";
      ordered: boolean;
      start: number;
      tight: boolean;
      items: MarkdownListItem[];
    }
  | { type: "blockquote"; children: MarkdownBlock[] }
  | {
      type: "table";
      align: MarkdownAlign[];
      head: MarkdownInline[][];
      rows: MarkdownInline[][][];
    }
  | { type: "hr" };

export interface MarkdownHeading {
  /** Het id op de kop, om naar te linken: href={`#${id}`}. */
  id: string;
  /** De tekst van de kop, zonder opmaak. */
  text: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface MarkdownDocument {
  /** De velden uit de frontmatter (alles als tekst). */
  data: Record<string, string>;
  blocks: MarkdownBlock[];
  /** Alle koppen in volgorde, met hun id: de bouwstenen van een inhoudstafel. */
  headings: MarkdownHeading[];
}

/* ------------------------------------------------------------------ */
/* Frontmatter en slugs                                                */
/* ------------------------------------------------------------------ */

/**
 * Leest de frontmatter bovenaan een Markdown-bestand:
 *
 *   ---
 *   title: Installeren
 *   description: "Zo zet je het op je pc."
 *   ---
 *
 * Geeft de velden (aanhalingstekens eraf) en de rest van de tekst terug.
 */
export function parseFrontmatter(source: string): {
  data: Record<string, string>;
  content: string;
} {
  const match = /^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  const data: Record<string, string> = {};
  if (!match) return { data, content: source };
  for (const regel of match[1].split(/\r?\n/)) {
    const [, sleutel, waarde] = /^([\w-]+)[ \t]*:[ \t]*(.*?)[ \t]*$/.exec(regel) ?? [];
    if (sleutel) data[sleutel] = waarde.replace(/^(["'])([\s\S]*)\1$/, "$2");
  }
  return { data, content: source.slice(match[0].length) };
}

/** Een id uit een kop: "Wat je krijgt?" → "wat-je-krijgt", "Één ding" → "een-ding". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* ------------------------------------------------------------------ */
/* Inline                                                              */
/* ------------------------------------------------------------------ */

const LEESTEKENS = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
const LEEG = /\s/;
const WOORDTEKEN = /[\p{L}\p{N}]/u;

type Referenties = Map<string, { href: string; title?: string }>;
const normaliseerLabel = (label: string) => label.trim().replace(/\s+/g, " ").toLowerCase();

/** Lengte van een rij gelijke tekens vanaf i. */
function rijLengte(tekst: string, i: number, teken: string) {
  let j = i;
  while (tekst[j] === teken) j++;
  return j - i;
}

/** Einde van een codespan die op i begint (index na de sluitende backticks), of -1. */
function eindeCode(tekst: string, i: number) {
  const n = rijLengte(tekst, i, "`");
  let j = i + n;
  while (j < tekst.length) {
    const k = tekst.indexOf("`", j);
    if (k === -1) return -1;
    const m = rijLengte(tekst, k, "`");
    if (m === n) return k + m;
    j = k + m;
  }
  return -1;
}

/** Index van de ] die bij de [ op i hoort (met nesten, escapes en codespans), of -1. */
function sluitHaak(tekst: string, i: number) {
  let diepte = 0;
  for (let j = i; j < tekst.length; j++) {
    const c = tekst[j];
    if (c === "\\") j++;
    else if (c === "`") {
      const e = eindeCode(tekst, j);
      if (e !== -1) j = e - 1;
    } else if (c === "[") diepte++;
    else if (c === "]" && --diepte === 0) return j;
  }
  return -1;
}

/** Leest "(url "titel")" vanaf i. Geeft href, titel en de index na ")" terug. */
function leesBestemming(tekst: string, i: number): { href: string; title?: string; einde: number } | null {
  if (tekst[i] !== "(") return null;
  let j = i + 1;
  while (j < tekst.length && LEEG.test(tekst[j])) j++;
  let href = "";
  if (tekst[j] === "<") {
    const k = tekst.indexOf(">", j);
    if (k === -1) return null;
    href = tekst.slice(j + 1, k);
    j = k + 1;
  } else {
    let haakjes = 0;
    const begin = j;
    while (j < tekst.length && !LEEG.test(tekst[j])) {
      if (tekst[j] === "\\") j++;
      else if (tekst[j] === "(") haakjes++;
      else if (tekst[j] === ")") {
        if (haakjes === 0) break;
        haakjes--;
      }
      j++;
    }
    href = tekst.slice(begin, j);
  }
  while (j < tekst.length && LEEG.test(tekst[j])) j++;
  let title: string | undefined;
  const open = tekst[j];
  if (open === '"' || open === "'" || open === "(") {
    const sluit = open === "(" ? ")" : open;
    let k = j + 1;
    while (k < tekst.length && tekst[k] !== sluit) k += tekst[k] === "\\" ? 2 : 1;
    if (k >= tekst.length) return null;
    title = ontsnap(tekst.slice(j + 1, k));
    j = k + 1;
    while (j < tekst.length && LEEG.test(tekst[j])) j++;
  }
  if (tekst[j] !== ")") return null;
  return { href: ontsnap(href), title, einde: j + 1 };
}

const ontsnap = (tekst: string) => tekst.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, "$1");

/**
 * Zoekt het sluitende scheidingsteken voor *, **, ***, _, __, ___ of ~~ vanaf i.
 * Slaat escapes en codespans over; een rij van een andere lengte (genest) ook.
 */
function zoekSluiter(tekst: string, i: number, teken: string, lengte: number) {
  for (let j = i; j < tekst.length; j++) {
    const c = tekst[j];
    if (c === "\\") {
      j++;
      continue;
    }
    if (c === "`") {
      const e = eindeCode(tekst, j);
      if (e !== -1) j = e - 1;
      continue;
    }
    if (c !== teken) continue;
    const n = rijLengte(tekst, j, teken);
    const ervoor = tekst[j - 1];
    const erna = tekst[j + n];
    const mag =
      n === lengte &&
      j > i &&
      ervoor !== undefined &&
      !LEEG.test(ervoor) &&
      (teken !== "_" || erna === undefined || !WOORDTEKEN.test(erna));
    if (mag) return j;
    j += n - 1;
  }
  return -1;
}

const URL_LOS = /^https?:\/\/[^\s<]*[^\s<.,:;"')\]!?*_~]/;

/** zonderLinks: binnen de tekst van een link geen nieuwe links (een <a> in een <a> mag niet). */
function parseInline(tekst: string, refs: Referenties, zonderLinks = false): MarkdownInline[] {
  const uit: MarkdownInline[] = [];
  let buffer = "";
  const tekstErbij = (waarde: string) => {
    buffer += waarde;
  };
  const leeg = () => {
    if (buffer) uit.push({ type: "text", value: buffer });
    buffer = "";
  };
  const push = (node: MarkdownInline) => {
    leeg();
    uit.push(node);
  };

  let i = 0;
  while (i < tekst.length) {
    const c = tekst[i];

    // Escapes en een harde regeleinde met \ op het einde van de regel
    if (c === "\\") {
      const volgend = tekst[i + 1];
      if (volgend === "\n") {
        push({ type: "break" });
        i += 2;
        continue;
      }
      if (volgend !== undefined && LEESTEKENS.test(volgend)) {
        tekstErbij(volgend);
        i += 2;
        continue;
      }
    }

    // Regeleinde: twee spaties ervoor = harde regeleinde, anders een spatie
    if (c === "\n") {
      if (/ {2,}$/.test(buffer)) {
        buffer = buffer.replace(/ +$/, "");
        push({ type: "break" });
      } else {
        buffer = buffer.replace(/ +$/, "");
        tekstErbij("\n");
      }
      i++;
      while (tekst[i] === " ") i++;
      continue;
    }

    if (c === "`") {
      const e = eindeCode(tekst, i);
      const n = rijLengte(tekst, i, "`");
      if (e === -1) {
        tekstErbij("`".repeat(n));
        i += n;
        continue;
      }
      let code = tekst.slice(i + n, e - n).replace(/\n/g, " ");
      if (/^ .*[^ ].* $/.test(code) || /^ [^ ] $/.test(code)) code = code.slice(1, -1);
      push({ type: "code", value: code });
      i = e;
      continue;
    }

    // Afbeelding en link
    if (c === "[" || (c === "!" && tekst[i + 1] === "[")) {
      const beeld = c === "!";
      const open = beeld ? i + 1 : i;
      const sluit = sluitHaak(tekst, open);
      if (sluit !== -1) {
        const label = tekst.slice(open + 1, sluit);
        let doel: { href: string; title?: string } | null = null;
        let einde = sluit + 1;
        const inline = leesBestemming(tekst, sluit + 1);
        if (inline) {
          doel = inline;
          einde = inline.einde;
        } else if (tekst[sluit + 1] === "[") {
          const k = tekst.indexOf("]", sluit + 2);
          if (k !== -1) {
            const sleutel = tekst.slice(sluit + 2, k) || label;
            doel = refs.get(normaliseerLabel(sleutel)) ?? null;
            if (doel) einde = k + 1;
          }
        } else doel = refs.get(normaliseerLabel(label)) ?? null;

        if (doel && (beeld || !zonderLinks)) {
          if (beeld)
            push({
              type: "image",
              src: doel.href,
              alt: platteTekst(parseInline(label, refs, true)),
              title: doel.title,
            });
          else
            push({
              type: "link",
              href: doel.href,
              title: doel.title,
              children: parseInline(label, refs, true),
            });
          i = einde;
          continue;
        }
      }
      tekstErbij(c);
      i++;
      continue;
    }

    // Autolink: <https://…> of <naam@domein.be>
    if (c === "<" && !zonderLinks) {
      const m =
        /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*)>/.exec(tekst.slice(i)) ??
        /^<([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/.exec(tekst.slice(i));
      if (m) {
        const href = m[1].includes(":") ? m[1] : `mailto:${m[1]}`;
        push({ type: "link", href, children: [{ type: "text", value: m[1] }] });
        i += m[0].length;
        continue;
      }
    }

    // Los adres: https://… (niet midden in een woord)
    if (!zonderLinks && (c === "h" || c === "H") && (i === 0 || /[\s(*_~]/.test(tekst[i - 1]))) {
      const m = URL_LOS.exec(tekst.slice(i));
      if (m) {
        push({
          type: "link",
          href: m[0],
          children: [{ type: "text", value: m[0] }],
        });
        i += m[0].length;
        continue;
      }
    }

    // Nadruk: *, **, ***, _, __, ___ en ~~
    if (c === "*" || c === "_" || c === "~") {
      const n = rijLengte(tekst, i, c);
      const erna = tekst[i + n];
      const ervoor = tekst[i - 1];
      const kanOpenen =
        erna !== undefined &&
        !LEEG.test(erna) &&
        (c !== "_" || ervoor === undefined || !WOORDTEKEN.test(ervoor)) &&
        (c !== "~" || n === 2);
      if (kanOpenen && n <= 3) {
        const j = zoekSluiter(tekst, i + n, c, n);
        if (j !== -1) {
          const binnen = parseInline(tekst.slice(i + n, j), refs, zonderLinks);
          if (c === "~") push({ type: "del", children: binnen });
          else if (n === 1) push({ type: "em", children: binnen });
          else if (n === 2) push({ type: "strong", children: binnen });
          else
            push({
              type: "strong",
              children: [{ type: "em", children: binnen }],
            });
          i = j + n;
          continue;
        }
      }
      tekstErbij(c.repeat(n));
      i += n;
      continue;
    }

    tekstErbij(c);
    i++;
  }
  leeg();
  return uit;
}

/** De tekst van inline-stukjes zonder opmaak (voor alt-teksten, ids en zoeken). */
export function platteTekst(nodes: MarkdownInline[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case "text":
        case "code":
          return node.value;
        case "image":
          return node.alt;
        case "break":
          return "\n";
        default:
          return platteTekst(node.children);
      }
    })
    .join("");
}

/* ------------------------------------------------------------------ */
/* Blokken                                                             */
/* ------------------------------------------------------------------ */

const R = {
  leeg: /^[ \t]*$/,
  fence: /^( {0,3})(`{3,}|~{3,})[ \t]*([^\s`]*)[ \t]*([^`]*?)[ \t]*$/,
  kop: /^ {0,3}(#{1,6})(?:[ \t]+|$)(.*?)(?:[ \t]+#+)?[ \t]*$/,
  lijn: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
  citaat: /^ {0,3}> ?/,
  item: /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)(.*)$/,
  setext1: /^ {0,3}=+[ \t]*$/,
  setext2: /^ {0,3}-+[ \t]*$/,
  ingesprongen: /^(?: {4}|\t)/,
  ref: /^ {0,3}\[([^\]]+)\]:[ \t]*<?([^\s>]+)>?(?:[ \t]+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?[ \t]*$/,
  tabelScheiding: /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,
};

/** Tabs naar spaties (tabstop 4), zodat inspringen overal hetzelfde telt. */
const zonderTabs = (regel: string) =>
  regel.includes("\t")
    ? regel.replace(/^[ \t]+/, (wit) => {
        let kolom = 0;
        for (const c of wit) kolom = c === "\t" ? kolom + 4 - (kolom % 4) : kolom + 1;
        return " ".repeat(kolom);
      })
    : regel;

const inspringing = (regel: string) => regel.length - regel.trimStart().length;

/** Splitst een tabelrij in cellen op | (niet op \|). */
function cellen(regel: string): string[] {
  let r = regel.trim();
  if (r.startsWith("|")) r = r.slice(1);
  if (r.endsWith("|") && !r.endsWith("\\|")) r = r.slice(0, -1);
  const uit: string[] = [];
  let huidige = "";
  for (let i = 0; i < r.length; i++) {
    if (r[i] === "\\" && r[i + 1] === "|") {
      huidige += "|";
      i++;
    } else if (r[i] === "|") {
      uit.push(huidige.trim());
      huidige = "";
    } else huidige += r[i];
  }
  uit.push(huidige.trim());
  return uit;
}

function isItem(regel: string) {
  return R.item.exec(regel);
}

/** Begint deze regel een nieuw blok (en onderbreekt hij dus een alinea)? */
function onderbreekt(regel: string) {
  if (R.fence.test(regel) || R.kop.test(regel) || R.lijn.test(regel) || R.citaat.test(regel)) return true;
  const item = isItem(regel);
  // Een genummerde lijst onderbreekt een alinea alleen als hij met 1 begint (zoals CommonMark).
  if (item && item[4].trim() !== "") return !/^\d/.test(item[2]) || /^1[.)]$/.test(item[2]);
  return false;
}

interface Context {
  refs: Referenties;
  koppen: MarkdownHeading[];
  ids: Map<string, number>;
}

function maakKop(level: number, ruw: string, ctx: Context): MarkdownBlock {
  let tekst = ruw.trim();
  let eigenId: string | undefined;
  const m = /[ \t]*\{#([\w-]+)\}$/.exec(tekst);
  if (m) {
    eigenId = m[1];
    tekst = tekst.slice(0, m.index).trim();
  }
  const children = parseInline(tekst, ctx.refs);
  const plat = platteTekst(children).replace(/\s+/g, " ").trim();
  let id = eigenId ?? (slugify(plat) || "sectie");
  if (!eigenId) {
    const aantal = ctx.ids.get(id) ?? 0;
    ctx.ids.set(id, aantal + 1);
    if (aantal) id = `${id}-${aantal}`;
  }
  const lvl = level as MarkdownHeading["level"];
  ctx.koppen.push({ id, text: plat, level: lvl });
  return { type: "heading", level: lvl, id, text: plat, children };
}

/** Haalt referentiedefinities ([id]: url "titel") uit de regels, overal in het document. */
function verzamelReferenties(regels: string[], refs: Referenties) {
  let inFence: string | null = null;
  return regels.filter((regel) => {
    const f = R.fence.exec(regel);
    if (f) {
      if (!inFence) inFence = f[2][0];
      else if (f[2][0] === inFence && !f[3]) inFence = null;
      return true;
    }
    if (inFence) return true;
    const m = R.ref.exec(regel);
    if (!m) return true;
    const sleutel = normaliseerLabel(m[1]);
    if (!refs.has(sleutel)) refs.set(sleutel, { href: m[2], title: m[3] ?? m[4] ?? m[5] });
    return false;
  });
}

function parseBlokken(regels: string[], ctx: Context): MarkdownBlock[] {
  const blokken: MarkdownBlock[] = [];
  let i = 0;

  while (i < regels.length) {
    const regel = regels[i];

    if (R.leeg.test(regel)) {
      i++;
      continue;
    }

    // Codeblok met ``` of ~~~
    const fence = R.fence.exec(regel);
    if (fence && !(fence[2][0] === "`" && fence[4].includes("`"))) {
      const [, wit, teken] = fence;
      const code: string[] = [];
      i++;
      while (i < regels.length) {
        const sluit = new RegExp(`^ {0,3}${teken[0] === "`" ? "`" : "~"}{${teken.length},}[ \\t]*$`);
        if (sluit.test(regels[i])) {
          i++;
          break;
        }
        code.push(regels[i].replace(new RegExp(`^ {0,${wit.length}}`), ""));
        i++;
      }
      blokken.push({
        type: "code",
        lang: fence[3] ?? "",
        meta: fence[4] ?? "",
        code: code.join("\n"),
      });
      continue;
    }

    // Kop met #
    const kop = R.kop.exec(regel);
    if (kop) {
      blokken.push(maakKop(kop[1].length, kop[2], ctx));
      i++;
      continue;
    }

    // Horizontale lijn (vóór lijsten: "* * *" is een lijn, geen lijst)
    if (R.lijn.test(regel)) {
      blokken.push({ type: "hr" });
      i++;
      continue;
    }

    // Citaat: regels met > plus "luie" vervolgregels van een alinea
    if (R.citaat.test(regel)) {
      const binnen: string[] = [];
      while (i < regels.length) {
        if (R.citaat.test(regels[i])) binnen.push(regels[i].replace(R.citaat, ""));
        else if (!R.leeg.test(regels[i]) && binnen.length && !R.leeg.test(binnen[binnen.length - 1]) && !onderbreekt(regels[i]))
          binnen.push(regels[i]);
        else break;
        i++;
      }
      blokken.push({ type: "blockquote", children: parseBlokken(binnen, ctx) });
      continue;
    }

    // Lijst
    const item = isItem(regel);
    if (item) {
      const lijst = parseLijst(regels, i, ctx);
      blokken.push(lijst.blok);
      i = lijst.volgende;
      continue;
    }

    // Ingesprongen codeblok (4 spaties)
    if (R.ingesprongen.test(regel)) {
      const code: string[] = [];
      while (i < regels.length && (R.ingesprongen.test(regels[i]) || R.leeg.test(regels[i]))) {
        code.push(regels[i].replace(/^(?: {4}|\t)/, ""));
        i++;
      }
      while (code.length && R.leeg.test(code[code.length - 1])) code.pop();
      blokken.push({ type: "code", lang: "", meta: "", code: code.join("\n") });
      continue;
    }

    // Tabel: kopregel met | en daaronder een scheidingsregel met evenveel kolommen
    if (regel.includes("|") && i + 1 < regels.length && R.tabelScheiding.test(regels[i + 1])) {
      const kop = cellen(regel);
      const scheiding = cellen(regels[i + 1]);
      if (kop.length === scheiding.length) {
        const align: MarkdownAlign[] = scheiding.map((cel) =>
          cel.startsWith(":") && cel.endsWith(":") ? "center" : cel.endsWith(":") ? "right" : cel.startsWith(":") ? "left" : null
        );
        const rows: MarkdownInline[][][] = [];
        i += 2;
        while (i < regels.length && !R.leeg.test(regels[i]) && !onderbreekt(regels[i])) {
          const rij = cellen(regels[i]);
          rows.push(kop.map((_, k) => parseInline(rij[k] ?? "", ctx.refs)));
          i++;
        }
        blokken.push({
          type: "table",
          align,
          head: kop.map((cel) => parseInline(cel, ctx.refs)),
          rows,
        });
        continue;
      }
    }

    // Alinea (of een kop met === / --- eronder)
    const alinea: string[] = [regel.trim()];
    i++;
    let setext = 0;
    while (i < regels.length && !R.leeg.test(regels[i])) {
      if (R.setext1.test(regels[i])) {
        setext = 1;
        i++;
        break;
      }
      if (R.setext2.test(regels[i])) {
        setext = 2;
        i++;
        break;
      }
      if (onderbreekt(regels[i])) break;
      if (regels[i].includes("|") && i + 1 < regels.length && R.tabelScheiding.test(regels[i + 1])) break;
      alinea.push(regels[i].replace(/^[ \t]+/, ""));
      i++;
    }
    if (setext) blokken.push(maakKop(setext, alinea.join(" "), ctx));
    else
      blokken.push({
        type: "paragraph",
        children: parseInline(alinea.join("\n").replace(/[ \t]+$/, ""), ctx.refs),
      });
  }

  return blokken;
}

function parseLijst(regels: string[], start: number, ctx: Context): { blok: MarkdownBlock; volgende: number } {
  const eerste = isItem(regels[start])!;
  const geordend = /^\d/.test(eerste[2]);
  const soort = geordend ? eerste[2].slice(-1) : eerste[2];
  const items: MarkdownListItem[] = [];
  let tight = true;
  let i = start;

  while (i < regels.length) {
    const m = isItem(regels[i]);
    if (!m) break;
    const zelfde = geordend ? /^\d/.test(m[2]) && m[2].slice(-1) === soort : m[2] === soort;
    if (!zelfde || R.lijn.test(regels[i])) break;

    // Waar de inhoud van dit item begint (marker + 1 tot 4 spaties)
    const spaties = m[3].length;
    const breedte = m[1].length + m[2].length + (spaties >= 1 && spaties <= 4 && m[4] !== "" ? spaties : 1);
    const binnen: string[] = [m[4]];
    i++;
    let vorigeLeeg = false;
    let leegBinnen = false;

    while (i < regels.length) {
      const r = regels[i];
      if (R.leeg.test(r)) {
        binnen.push("");
        vorigeLeeg = true;
        i++;
        continue;
      }
      if (inspringing(r) >= breedte) {
        if (vorigeLeeg) leegBinnen = true;
        binnen.push(r.slice(breedte));
        vorigeLeeg = false;
        i++;
        continue;
      }
      // Luie vervolgregel van een alinea in het item
      if (!vorigeLeeg && !onderbreekt(r) && !isItem(r)) {
        binnen.push(r.trim());
        i++;
        continue;
      }
      break;
    }

    // Lege regels op het einde horen bij de ruimte tussen items, niet bij het item
    let achteraan = 0;
    while (binnen.length > 1 && binnen[binnen.length - 1] === "") {
      binnen.pop();
      achteraan++;
    }
    if (leegBinnen && binnen.some((r, k) => r === "" && k > 0)) tight = false;

    let checked: boolean | null = null;
    const taak = /^\[([ xX])\](?:[ \t]+|$)/.exec(binnen[0]);
    if (taak) {
      checked = taak[1] !== " ";
      binnen[0] = binnen[0].slice(taak[0].length);
    }
    items.push({ checked, children: parseBlokken(binnen, ctx) });

    if (achteraan) {
      // Een lege regel tussen twee items maakt de lijst "los" (alinea's met witruimte)
      const volgend = regels[i] !== undefined ? isItem(regels[i]) : null;
      if (volgend && (geordend ? volgend[2].slice(-1) === soort && /^\d/.test(volgend[2]) : volgend[2] === soort)) tight = false;
    }
  }

  return {
    blok: {
      type: "list",
      ordered: geordend,
      start: geordend ? parseInt(eerste[2], 10) : 1,
      tight,
      items,
    },
    volgende: i,
  };
}

/* ------------------------------------------------------------------ */
/* Publieke helpers                                                    */
/* ------------------------------------------------------------------ */

/** Zet Markdown (met of zonder frontmatter) om naar een boom met blokken, koppen en frontmatter. */
export function parseMarkdown(source: string): MarkdownDocument {
  const { data, content } = parseFrontmatter(source);
  const ctx: Context = { refs: new Map(), koppen: [], ids: new Map() };
  const regels = verzamelReferenties(content.replace(/\r\n?/g, "\n").split("\n").map(zonderTabs), ctx.refs);
  const blocks = parseBlokken(regels, ctx);
  return { data, blocks, headings: ctx.koppen };
}

/**
 * De koppen van een Markdown-tekst, met dezelfde ids als het Markdown-component
 * ze geeft. Standaard niveau 2 en 3: precies wat een inhoudstafel nodig heeft.
 *
 *   getHeadings(bron)            → [{ id: "installeren", text: "Installeren", level: 2 }, …]
 *   getHeadings(bron, [1, 2, 3]) → ook de titel
 */
export function getHeadings(source: string, levels: number[] = [2, 3]): MarkdownHeading[] {
  return parseMarkdown(source).headings.filter((kop) => levels.includes(kop.level));
}

function blokTekst(blok: MarkdownBlock): string {
  switch (blok.type) {
    case "heading":
      return blok.text;
    case "paragraph":
      return platteTekst(blok.children);
    case "code":
      return blok.code;
    case "list":
      return blok.items.map((item) => item.children.map(blokTekst).join(" ")).join(" ");
    case "blockquote":
      return blok.children.map(blokTekst).join(" ");
    case "table":
      return [blok.head, ...blok.rows].map((rij) => rij.map(platteTekst).join(" ")).join(" ");
    default:
      return "";
  }
}

/** De volledige tekst zonder opmaak (zonder frontmatter), bv. voor een zoekindex. */
export function markdownToText(source: string): string {
  return parseMarkdown(source).blocks.map(blokTekst).join(" ").replace(/\s+/g, " ").trim();
}
