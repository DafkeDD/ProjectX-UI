#!/usr/bin/env node
/**
 * Zet de plain-CSS-componenten om naar Tailwind-versies in packages/ui/src/tailwind.
 *
 *   node scripts/css-naar-tailwind.mjs            alles wat nog geen Tailwind-versie heeft
 *   node scripts/css-naar-tailwind.mjs tabs input  enkel deze bestanden
 *   node scripts/css-naar-tailwind.mjs --force     ook bestaande Tailwind-versies overschrijven
 *
 * Werkwijze: elke CSS-regel wordt aan de klasse gehangen die het element stijlt
 * (de laatste .lui-klasse in de selector). Toestanden worden Tailwind-varianten
 * (hover:, data-[state=open]:, [&:hover:not(:disabled)]:), voorouders worden
 * [.ui-x_&]: met een markeerklasse ui-x op dat element, en declaraties worden
 * utilities (flex, gap-[8px], bg-surface …) of [eigenschap:waarde].
 * In de .tsx vervangt het script dan elke "lui-x" door die utilities.
 *
 * Eenmalig hulpmiddel: het resultaat is gewone broncode die je daarna met de
 * hand bijwerkt. Draai het niet opnieuw over bestanden die je al aanpaste
 * (zonder --force slaat het bestaande Tailwind-versies over).
 */
import postcss from "postcss";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "packages/ui/src");
const twDir = join(src, "tailwind");
const args = process.argv.slice(2);
const force = args.includes("--force");
const alleen = args.filter((a) => !a.startsWith("-"));

/* ------------------------------------------------------------------ */
/* 1. CSS inlezen                                                      */
/* ------------------------------------------------------------------ */
const cssBestanden = [
  join(src, "styles/base.css"),
  ...readdirSync(join(src, "components")).filter((f) => f.endsWith(".css")).map((f) => join(src, "components", f)),
  join(src, "motion/motion.css"),
];

/** klasse -> [{ variant, decls, volgorde }] */
const regels = new Map();
/** klassen die als voorouder/buur/argument gebruikt worden: die krijgen een markeerklasse ui-x */
const markeer = new Set();
const keyframes = [];
const waarschuwingen = [];
let volgorde = 0;

function splitsTopniveau(tekst, scheider) {
  const delen = [];
  let diepte = 0;
  let huidig = "";
  let quote = null;
  for (const ch of tekst) {
    if (quote) {
      huidig += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === "(" || ch === "[") diepte += 1;
    if (ch === ")" || ch === "]") diepte -= 1;
    if (ch === scheider && diepte === 0) {
      delen.push(huidig);
      huidig = "";
    } else huidig += ch;
  }
  delen.push(huidig);
  return delen.map((d) => d.trim()).filter(Boolean);
}

/** ".a .b > .c" -> [{ comb: "", sel: ".a" }, { comb: " ", sel: ".b" }, { comb: ">", sel: ".c" }] */
function compounds(selector) {
  const uit = [];
  let diepte = 0;
  let huidig = "";
  let comb = "";
  let quote = null;
  const s = selector.trim().replace(/\s*([>+~])\s*/g, "$1").replace(/\s+/g, " ");
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (quote) {
      huidig += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === "(" || ch === "[") diepte += 1;
    if (ch === ")" || ch === "]") diepte -= 1;
    if (diepte === 0 && (ch === " " || ch === ">" || ch === "+" || ch === "~")) {
      if (huidig) uit.push({ comb, sel: huidig });
      huidig = "";
      comb = ch;
      continue;
    }
    huidig += ch;
  }
  if (huidig) uit.push({ comb, sel: huidig });
  return uit;
}

const klasseIn = (sel) => [...sel.matchAll(/\.(lui-[\w-]+)/g)].map((m) => m[1]);
/** Alle .lui-klassen buiten :where()/:is()-wrappers die het element zelf aanduiden. */
const eigenKlassen = (sel) => klasseIn(sel.replace(/:(not|has|is|where)\((?:[^()]|\([^()]*\))*\)/g, (m) => (m.startsWith(":where(") || m.startsWith(":is(") ? m.slice(m.indexOf("(") + 1, -1) : "")));

function vervangMarkers(sel) {
  return sel.replace(/\.(lui-[\w-]+)/g, (_, k) => {
    markeer.add(k);
    return `.ui-${k.slice(4)}`;
  });
}

/** Zet een at-rule-keten om naar varianten. */
function atVarianten(node) {
  const lijst = [];
  for (let p = node.parent; p && p.type !== "root"; p = p.parent) {
    if (p.type !== "atrule") continue;
    const param = p.params.trim();
    if (p.name === "media") {
      if (/prefers-reduced-motion:\s*reduce/.test(param)) lijst.unshift("motion-reduce");
      else if (/^\(max-width:\s*([\d.]+px)\)$/.test(param)) lijst.unshift(`max-[${param.match(/([\d.]+px)/)[1]}]`);
      else if (/^\(min-width:\s*([\d.]+px)\)$/.test(param)) lijst.unshift(`min-[${param.match(/([\d.]+px)/)[1]}]`);
      else if (/prefers-color-scheme:\s*dark/.test(param)) lijst.unshift("dark");
      else lijst.unshift(`[@media${param.replace(/\s+/g, "_")}]`);
    } else if (p.name === "supports") lijst.unshift(`[@supports${param.replace(/\s+/g, "_")}]`);
    else if (p.name === "container") lijst.unshift(`[@container${param.replace(/\s+/g, "_")}]`);
    else waarschuwingen.push(`onbekende at-rule @${p.name} ${param}`);
  }
  return lijst;
}

const EENVOUDIG = {
  ":hover": "hover",
  ":focus": "focus",
  ":focus-visible": "focus-visible",
  ":focus-within": "focus-within",
  ":active": "active",
  ":disabled": "disabled",
  ":checked": "checked",
  ":first-child": "first",
  ":last-child": "last",
  ":only-child": "only",
  ":empty": "empty",
  ":placeholder-shown": "placeholder-shown",
  ":invalid": "invalid",
  ":open": "open",
};
const PSEUDO_EL = {
  "::before": "before",
  "::after": "after",
  "::placeholder": "placeholder",
  "::selection": "selection",
  "::marker": "marker",
  "::backdrop": "backdrop",
  "::file-selector-button": "file",
};

/** Voorwaarden op het element zelf ([data-x], :hover …) -> één variant. */
function eigenVariant(voorwaarden) {
  if (!voorwaarden) return [];
  if (EENVOUDIG[voorwaarden]) return [EENVOUDIG[voorwaarden]];
  let m = voorwaarden.match(/^\[data-([\w-]+)(?:="([^"]*)")?\]$/);
  if (m && !/[\s_]/.test(m[2] ?? "")) return [m[2] === undefined ? `data-[${m[1]}]` : `data-[${m[1]}=${m[2]}]`];
  m = voorwaarden.match(/^\[aria-([\w-]+)="(true)"\]$/);
  if (m && ["expanded", "selected", "checked", "pressed", "disabled", "current", "invalid", "busy", "hidden", "readonly", "required"].includes(m[1])) return [`aria-${m[1]}`];
  // Een elementnaam vooraan (a:hover, button): die hoort vóór de & (a&:hover), anders wordt het `.x a`-achtige onzin.
  m = voorwaarden.match(/^([a-z][a-z0-9]*)(.*)$/);
  if (m) return [`[${m[1]}&${arb(m[2])}]`];
  return [`[&${arb(voorwaarden)}]`];
}

/** Tekst veilig maken voor in een arbitraire variant of waarde. */
function arb(tekst) {
  return tekst.replace(/_/g, "\\_").replace(/"/g, "'").replace(/\s+/g, "_");
}

/** ":is(.lui-a, .lui-b)[x]" -> [".lui-a[x]", ".lui-b[x]"], zodat elke klasse een eigen eigenaar is. */
function klapIsUit(selector) {
  const m = /:(is|where)\(/.exec(selector);
  if (!m) return [selector];
  let diepte = 0;
  let eind = -1;
  for (let i = m.index + m[0].length - 1; i < selector.length; i += 1) {
    if (selector[i] === "(") diepte += 1;
    if (selector[i] === ")") {
      diepte -= 1;
      if (diepte === 0) {
        eind = i;
        break;
      }
    }
  }
  const binnen = selector.slice(m.index + m[0].length, eind);
  if (!/\.lui-/.test(binnen)) {
    // Geen lui-klassen erin: laat staan, maar klap de rest van de selector wel uit.
    const rest = klapIsUit(selector.slice(eind + 1));
    return rest.map((r) => selector.slice(0, eind + 1) + r);
  }
  const voor = selector.slice(0, m.index);
  const na = selector.slice(eind + 1);
  return splitsTopniveau(binnen, ",").flatMap((arg) => klapIsUit(voor + arg + na));
}

function verwerkRegel(rule) {
  if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
  const decls = [];
  rule.each((n) => {
    if (n.type === "decl") decls.push({ prop: n.prop, value: n.value, important: n.important });
  });
  if (decls.length === 0) return;
  const ats = atVarianten(rule);

  for (const selector of splitsTopniveau(rule.selector, ",").flatMap(klapIsUit)) {
    const delen = compounds(selector);
    let t = -1;
    delen.forEach((d, i) => {
      if (eigenKlassen(d.sel).length) t = i;
    });
    if (t === -1) continue; // geen lui-klasse: globale regel, hoort in base.css

    const doel = delen[t].sel;
    const klassen = eigenKlassen(doel);
    const eigenaar = klassen[klassen.length - 1];

    // Voorwaarden op het doel-element: alles behalve de eigenaar-klasse en het pseudo-element.
    let rest = doel.replace(/:where\((\.lui-[\w-]+)\)/g, "$1").replace(`.${eigenaar}`, "");
    let pseudoEl = null;
    const pm = rest.match(/(::[\w-]+(?:\([^)]*\))?)$/);
    if (pm) {
      pseudoEl = pm[1];
      rest = rest.slice(0, -pm[1].length);
    }
    rest = vervangMarkers(rest);

    const varianten = [...ats];
    // Voorouders en buren
    if (t > 0) {
      let anc = "";
      for (let i = 0; i < t; i += 1) {
        anc += (i === 0 ? "" : delen[i].comb === " " ? " " : delen[i].comb) + delen[i].sel;
      }
      const comb = delen[t].comb === " " ? " " : delen[t].comb;
      anc = vervangMarkers(anc.replace(/:where\((\.lui-[\w-]+)\)/g, "$1"));
      // [data-theme=dark] als voorouder = dark:
      if (/^\[data-theme="?dark"?\]$/.test(anc) && comb === " ") varianten.push("dark");
      else varianten.push(`[${arb(anc + comb)}&]`);
    }
    varianten.push(...eigenVariant(rest));
    // Afstammelingen zonder lui-klasse (svg, span …)
    if (t < delen.length - 1) {
      let na = "";
      for (let i = t + 1; i < delen.length; i += 1) na += (delen[i].comb === " " ? " " : delen[i].comb) + delen[i].sel;
      varianten.push(`[&${arb(vervangMarkers(na))}]`);
    }
    if (pseudoEl) varianten.push(PSEUDO_EL[pseudoEl] ?? `[&${pseudoEl}]`);

    const lijst = regels.get(eigenaar) ?? [];
    lijst.push({ variant: varianten.map((v) => `${v}:`).join(""), decls, volgorde: volgorde++ });
    regels.set(eigenaar, lijst);
  }
}

for (const bestand of cssBestanden) {
  const ast = postcss.parse(readFileSync(bestand, "utf8"), { from: bestand });
  ast.walk((node) => {
    if (node.type === "rule") verwerkRegel(node);
    if (node.type === "atrule" && (/keyframes$/.test(node.name) || node.name === "property")) {
      if (!bestand.endsWith("base.css")) keyframes.push(node.toString());
    }
  });
}

/* ------------------------------------------------------------------ */
/* 2. Declaraties -> utilities                                          */
/* ------------------------------------------------------------------ */
const KLEUREN = new Set([
  "accent", "accent-hover", "accent-active", "accent-fg", "accent-tint", "accent-tint-2", "accent-border",
  "bg", "surface", "surface-2", "surface-3", "surface-hover", "border", "border-strong",
  "text", "text-2", "text-3", "text-inv", "overlay",
  "green", "green-tint", "green-border", "amber", "amber-tint", "amber-border",
  "red", "red-tint", "red-border", "blue", "blue-tint", "blue-border", "violet", "violet-tint", "violet-border",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
]);
const RADII = new Set(["xs", "sm", "md", "lg", "xl", "2xl", "full"]);
const SCHADUW = { "var(--sh-xs)": "shadow-xs", "var(--sh-sm)": "shadow-sm", "var(--sh-md)": "shadow-md", "var(--sh-lg)": "shadow-lg", "var(--sh-xl)": "shadow-xl", "var(--ring)": "shadow-ring", "var(--ring-red)": "shadow-ring-red", none: "shadow-none" };
const FS = new Set(["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl"]);

const tokenKleur = (v) => {
  const m = v.match(/^var\(--([\w-]+)\)$/);
  return m && KLEUREN.has(m[1]) ? m[1] : null;
};
const w = (v) => arb(v);

/** Lengte-achtige waarde -> suffix voor w-, h-, p-, gap- … */
function maat(v) {
  if (v === "0") return "0";
  if (v === "100%") return "full";
  if (v === "auto") return "auto";
  return `[${w(v)}]`;
}

const SIMPEL = {
  display: { block: "block", "inline-block": "inline-block", inline: "inline", flex: "flex", "inline-flex": "inline-flex", grid: "grid", "inline-grid": "inline-grid", none: "hidden", contents: "contents" },
  position: { relative: "relative", absolute: "absolute", fixed: "fixed", sticky: "sticky", static: "static" },
  "flex-direction": { column: "flex-col", row: "flex-row", "column-reverse": "flex-col-reverse", "row-reverse": "flex-row-reverse" },
  "flex-wrap": { wrap: "flex-wrap", nowrap: "flex-nowrap" },
  "align-items": { center: "items-center", "flex-start": "items-start", start: "items-start", "flex-end": "items-end", end: "items-end", stretch: "items-stretch", baseline: "items-baseline" },
  "justify-content": { center: "justify-center", "space-between": "justify-between", "flex-start": "justify-start", start: "justify-start", "flex-end": "justify-end", end: "justify-end", "space-around": "justify-around" },
  "align-self": { center: "self-center", "flex-start": "self-start", start: "self-start", "flex-end": "self-end", end: "self-end", stretch: "self-stretch" },
  "place-items": { center: "place-items-center" },
  overflow: { hidden: "overflow-hidden", auto: "overflow-auto", visible: "overflow-visible", clip: "overflow-clip" },
  "overflow-x": { auto: "overflow-x-auto", hidden: "overflow-x-hidden" },
  "overflow-y": { auto: "overflow-y-auto", hidden: "overflow-y-hidden" },
  cursor: { pointer: "cursor-pointer", "not-allowed": "cursor-not-allowed", default: "cursor-default", grab: "cursor-grab", grabbing: "cursor-grabbing", text: "cursor-text" },
  "white-space": { nowrap: "whitespace-nowrap", normal: "whitespace-normal", "pre-wrap": "whitespace-pre-wrap" },
  "text-align": { center: "text-center", left: "text-left", right: "text-right", start: "text-start", end: "text-end" },
  "pointer-events": { none: "pointer-events-none", auto: "pointer-events-auto" },
  "user-select": { none: "select-none" },
  "text-transform": { uppercase: "uppercase", lowercase: "lowercase", none: "normal-case" },
  "font-variant-numeric": { "tabular-nums": "tabular-nums" },
  "text-overflow": { ellipsis: "text-ellipsis" },
  flex: { 1: "flex-1", none: "flex-none", "1 1 0": "flex-1", auto: "flex-auto" },
  "flex-shrink": { 0: "shrink-0" },
  "flex-grow": { 1: "grow" },
  visibility: { hidden: "invisible", visible: "visible" },
  isolation: { isolate: "isolate" },
};
const MAAT_PROPS = {
  width: "w", height: "h", "min-width": "min-w", "min-height": "min-h", "max-width": "max-w", "max-height": "max-h",
  gap: "gap", "row-gap": "gap-y", "column-gap": "gap-x",
  padding: "p", "padding-top": "pt", "padding-bottom": "pb", "padding-left": "pl", "padding-right": "pr",
  "padding-inline": "px", "padding-block": "py", "padding-inline-start": "ps", "padding-inline-end": "pe",
  margin: "m", "margin-top": "mt", "margin-bottom": "mb", "margin-left": "ml", "margin-right": "mr",
  "margin-inline": "mx", "margin-block": "my", "margin-inline-start": "ms", "margin-inline-end": "me",
  top: "top", bottom: "bottom", left: "left", right: "right", inset: "inset",
  "inset-inline-start": "start", "inset-inline-end": "end",
};

/** Kleurwaarde -> suffix: token-naam of [color:…]. */
function kleur(v) {
  return tokenKleur(v) ?? (v === "transparent" ? "transparent" : v === "currentColor" || v === "currentcolor" ? "current" : `[color:${w(v)}]`);
}
const RANDZIJDE = { "border-top": "t", "border-bottom": "b", "border-left": "l", "border-right": "r", "border-inline-start": "s", "border-inline-end": "e", "border-inline": "x", "border-block": "y", border: "" };

function utility(prop, value) {
  const v = value.trim().replace(/\s+/g, " ");
  // Preflight van Tailwind doet dit al voor knoppen en velden; als arbitraire
  // eigenschap zou het bovendien ná text-*/font-* komen en die overschrijven.
  if (prop === "font" && v === "inherit") return "";
  if (prop === "font-family" && v === "inherit") return "";
  if (prop in RANDZIJDE) {
    const z = RANDZIJDE[prop] ? `-${RANDZIJDE[prop]}` : "";
    if (v === "none" || v === "0") return `border${z}-0`;
    const delen = splitsTopniveau(v, " ");
    const uit = [];
    for (const d of delen) {
      if (/^[\d.]+(px|em|rem)?$/.test(d)) uit.push(d === "1px" ? `border${z}` : `border${z}-[${d}]`);
      else if (["solid", "dashed", "dotted", "double", "none"].includes(d)) uit.push(`border-${d}`);
      else uit.push(`border${z}-${kleur(d)}`);
    }
    if (!uit.some((u) => /^border(-[a-z])?(-\[[\d.]+(px|em|rem)\])?$/.test(u))) uit.unshift(`border${z}`);
    return uit.join(" ");
  }
  if (/^border-(top|bottom|left|right|inline-start|inline-end)-color$/.test(prop)) {
    return `border-${RANDZIJDE[prop.replace(/-color$/, "")]}-${kleur(v)}`;
  }
  if (prop === "border-width" && !v.includes(" ")) return v === "1px" ? "border" : `border-[${w(v)}]`;
  if (prop === "border-style") return `border-${v}`;
  if (prop === "background" || prop === "background-color") {
    if (v === "none") return "bg-none";
    if (/gradient\(|url\(/.test(v)) return prop === "background" && /^(linear|radial|conic|repeating)[\w-]*gradient\((?:[^()]|\([^()]*\)|\((?:[^()]|\([^()]*\))*\))*\)$/.test(v) ? `bg-[${w(v)}]` : `[${prop}:${w(v)}]`;
    if (!v.includes(" ") || /^(color-mix|rgb|rgba|hsl|oklch|oklab)\(/.test(v)) return `bg-${kleur(v)}`;
  }
  if (prop === "color") return `text-${kleur(v)}`;
  if (prop === "border-color" && !v.includes(" ")) return `border-${kleur(v)}`;
  if (prop === "box-shadow" && !SCHADUW[v]) return `shadow-[${w(v)}]`;
  if (prop === "text-decoration" && v === "none") return "no-underline";
  if (prop === "list-style" && v === "none") return "list-none";
  if (prop === "object-fit") return `object-${v}`;
  if (prop === "aspect-ratio") return `aspect-[${w(v.replace(/\s*\/\s*/, "/"))}]`;
  if (prop === "grid-template-columns") return `grid-cols-[${w(v)}]`;
  if (prop === "grid-template-rows") return `grid-rows-[${w(v)}]`;
  if (prop === "gap" && splitsTopniveau(v, " ").length === 2) {
    const [r, c] = splitsTopniveau(v, " ");
    return `gap-y-${maat(r)} gap-x-${maat(c)}`;
  }
  if (prop === "border-radius" && v.includes(" ")) return `rounded-[${w(v)}]`;
  if (prop === "outline-offset") return `outline-offset-[${w(v)}]`;
  if (SIMPEL[prop]?.[v]) return SIMPEL[prop][v];
  if (prop === "outline" && (v === "none" || v === "0")) return "outline-none";
  if (MAAT_PROPS[prop]) {
    const delen = v.split(" ");
    // padding: 0 12px -> py-0 px-[12px] (twee waarden); meer waarden blijven één arbitraire waarde
    if ((prop === "padding" || prop === "margin") && delen.length === 2 && !v.includes("(")) {
      const k = prop === "padding" ? "p" : "m";
      return `${k}y-${maat(delen[0])} ${k}x-${maat(delen[1])}`;
    }
    if (delen.length > 2 && ["padding", "margin", "inset"].includes(prop) && !v.includes("(")) {
      return `${MAAT_PROPS[prop]}-[${w(v)}]`;
    }
    if (delen.length === 1 || v.startsWith("calc(") || v.startsWith("min(") || v.startsWith("max(") || v.startsWith("clamp(")) {
      return `${MAAT_PROPS[prop]}-${maat(v)}`;
    }
  }
  if (prop === "fill" && tokenKleur(v)) return `fill-${tokenKleur(v)}`;
  if (prop === "stroke" && tokenKleur(v)) return `stroke-${tokenKleur(v)}`;
  if (prop === "border-radius") {
    const m = v.match(/^var\(--r-([\w]+)\)$/);
    if (m && RADII.has(m[1])) return `rounded-${m[1]}`;
    if (v === "50%" || v === "999px") return "rounded-full";
    if (v === "0") return "rounded-none";
    if (!v.includes(" ")) return `rounded-[${w(v)}]`;
  }
  if (prop === "box-shadow" && SCHADUW[v]) return SCHADUW[v];
  if (prop === "font-size") {
    const m = v.match(/^var\(--fs-([\w]+)\)$/);
    if (m && FS.has(m[1])) return `text-${m[1]}`;
    if (/^[\d.]+(px|em|rem)$/.test(v)) return `text-[${v}]`;
    if (/^(var|calc|clamp|min|max)\(/.test(v)) return `text-[length:${w(v)}]`;
  }
  if (prop === "font-weight") {
    const namen = { 400: "font-normal", 500: "font-medium", 600: "font-semibold", 700: "font-bold" };
    return namen[v] ?? `font-[${w(v)}]`;
  }
  if (prop === "font-family" && v === "var(--mono)") return "font-mono";
  if (prop === "opacity") return `opacity-[${w(v)}]`;
  if (prop === "z-index") return `z-[${w(v)}]`;
  if (prop === "line-height") return `leading-[${w(v)}]`;
  if (prop === "letter-spacing") return `tracking-[${w(v)}]`;
  if (prop === "content") return `content-[${w(v)}]`;
  return `[${prop}:${w(v)}]`;
}

/** Utilities voor een klasse, in CSS-volgorde. */
function utilitiesVoor(klasse) {
  return ontdubbel(entriesVoor(klasse));
}

/** Een latere regel voor dezelfde eigenschap en variant wint, zoals in CSS. */
function ontdubbel(uit) {
  const laatste = new Map();
  uit.forEach((x, i) => laatste.set(x.sleutel, i));
  return uit.filter((x, i) => laatste.get(x.sleutel) === i).map((x) => x.u);
}

/** Utilities die uit verschillende eigenschappen komen maar elkaar toch overschrijven. */
function groep(u) {
  if (/^border-(solid|dashed|dotted|double|none|hidden)$/.test(u)) return "border-style";
  if (/^(flex-1|flex-none|flex-auto|\[flex:.*\])$/.test(u)) return "flex";
  return null;
}

function entriesVoor(klasse) {
  const lijst = (regels.get(klasse) ?? []).slice().sort((a, b) => a.volgorde - b.volgorde);
  const uit = [];
  for (const { variant, decls } of lijst) {
    for (const d of decls) {
      utility(d.prop, d.value)
        .split(" ")
        .filter(Boolean)
        .forEach((u, i) => uit.push({ u: `${variant}${u}${d.important ? "!" : ""}`, sleutel: `${variant}|${groep(u) ?? `${d.prop}|${i}`}` }));
    }
  }
  return uit;
}

function klasseTekst(klasse) {
  const delen = utilitiesVoor(klasse);
  if (markeer.has(klasse)) delen.unshift(`ui-${klasse.slice(4)}`);
  return delen.join(" ");
}

/* ------------------------------------------------------------------ */
/* 3. TSX omzetten                                                     */
/* ------------------------------------------------------------------ */
/* Met de hand geschreven Tailwind-versies: nooit overschrijven, ook niet met --force. */
const HANDGESCHREVEN = new Set([
  "avatar", "badge", "button", "card", "chip", "copy-button", "fx-button", "kbd",
  "logout-button", "separator", "skeleton", "spinner", "text",
]);
const bronnen = [
  ...readdirSync(join(src, "components")).filter((f) => f.endsWith(".tsx")).map((f) => ({ map: "components", naam: f.replace(/\.tsx$/, "") })),
  ...readdirSync(join(src, "motion")).filter((f) => f.endsWith(".tsx")).map((f) => ({ map: "motion", naam: f.replace(/\.tsx$/, "") })),
  // Hulpbestanden met eigen markup (grafiekassen, count-up) krijgen ook een Tailwind-versie.
  ...readdirSync(join(src, "lib"))
    .filter((f) => f.endsWith(".tsx") && /className=/.test(readFileSync(join(src, "lib", f), "utf8")))
    .map((f) => ({ map: "lib", naam: f.replace(/\.tsx$/, "") })),
];
const doelPad = (b) => join(twDir, b.map === "motion" ? "motion" : "", `${b.naam}.tsx`);
const omTeZetten = bronnen.filter((b) => {
  const code = readFileSync(join(src, b.map, `${b.naam}.tsx`), "utf8");
  if (!/lui-/.test(code)) return false;
  if (alleen.length && !alleen.includes(b.naam)) return false;
  if (b.map === "components" && HANDGESCHREVEN.has(b.naam)) return false;
  if (existsSync(doelPad(b)) && !force) return false;
  return true;
});
const omgezetNamen = new Set([
  ...bronnen.filter((b) => b.map === "components" && (existsSync(doelPad(b)) || omTeZetten.includes(b))).map((b) => `components/${b.naam}`),
  ...bronnen.filter((b) => b.map === "motion" && (existsSync(doelPad(b)) || omTeZetten.includes(b))).map((b) => `motion/${b.naam}`),
  ...bronnen.filter((b) => b.map === "lib" && (existsSync(doelPad(b)) || omTeZetten.includes(b))).map((b) => `lib/${b.naam}`),
]);

// Klassen die de code zelf opzoekt (querySelector(".lui-x"), closest(…)) krijgen een markeerklasse ui-x.
for (const b of bronnen) {
  const code = readFileSync(join(src, b.map, `${b.naam}.tsx`), "utf8");
  for (const m of code.matchAll(/["'`][^"'`]*?\.(lui-[\w-]+)/g)) markeer.add(m[1]);
}
const alleKlassen = new Set(regels.keys());
const templates = [];

function zetTokensOm(tekst) {
  // Meerdere lui-klassen samen (bv. "lui-rescol lui-rescol-collapsed"): de latere klasse
  // wint per eigenschap, zodat er geen botsende utilities (flex-1 én [flex:0_0_54px]) overblijven.
  const tokens = tekst.trim().split(/\s+/);
  const lui = tokens.filter((t) => /^lui-[\w-]+$/.test(t));
  if (lui.length > 1 && tokens.length === lui.length) {
    const markers = lui.filter((k) => markeer.has(k)).map((k) => `ui-${k.slice(4)}`);
    const entries = lui.flatMap((k) => (alleKlassen.has(k) ? entriesVoor(k) : []));
    return [...markers, ...ontdubbel(entries)].join(" ");
  }
  return tekst
    .split(/(\s+)/)
    .map((tok) => {
      if (!/^lui-[\w-]+$/.test(tok)) return tok;
      if (alleKlassen.has(tok) || markeer.has(tok)) return klasseTekst(tok);
      return ""; // modifier zonder eigen CSS
    })
    .join("")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Vervangt commentaar door plaatshouders (strings en templates blijven heel). */
function maskeerCommentaar(code) {
  const stukken = [];
  let uit = "";
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const volgend = code[i + 1];
    if (ch === "/" && volgend === "*") {
      const eind = code.indexOf("*/", i + 2);
      const stuk = code.slice(i, eind === -1 ? code.length : eind + 2);
      uit += `\u0000${stukken.push(stuk) - 1}\u0000`;
      i += stuk.length;
    } else if (ch === "/" && volgend === "/") {
      const eind = code.indexOf("\n", i);
      const stuk = code.slice(i, eind === -1 ? code.length : eind);
      uit += `\u0000${stukken.push(stuk) - 1}\u0000`;
      i += stuk.length;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) j += code[j] === "\\" ? 2 : 1;
      uit += code.slice(i, j + 1);
      i = j + 1;
    } else {
      uit += ch;
      i += 1;
    }
  }
  return { uit, herstel: (c) => c.replace(/\u0000(\d+)\u0000/g, (_, n) => stukken[Number(n)]) };
}

function zetCodeOm(origineel, b) {
  const { uit: gemaskeerd, herstel } = maskeerCommentaar(origineel);
  let code = gemaskeerd;
  let lookupTeller = 0;
  const lookups = [];

  // Template literals met `lui-x-${…}`: opzoektabel.
  code = code.replace(/`([^`]*)`/g, (heel, binnen) => {
    if (!/lui-[\w-]*\$\{/.test(binnen) && !/(^|\s)lui-[\w-]+/.test(binnen)) return heel;
    const nieuw = binnen.replace(/lui-([\w-]*-)\$\{([^}]+)\}([\w-]*)/g, (m, prefix, expr, na) => {
      const pre = `lui-${prefix}`;
      // Id's (lui-checkbox-${autoId}, lui-donut-${useId()}) zijn geen klassen.
      if (/id\b|Id\b|useId|[nN]ame\b|counter|random/.test(expr)) {
        templates.push(`${b.naam}: \`${m}\` laat staan (id)`);
        return m;
      }
      const kandidaten = [...alleKlassen, ...markeer].filter((k) => k.startsWith(pre) && k.endsWith(na) && k.length > pre.length + na.length);
      if (kandidaten.length === 0) {
        templates.push(`${b.naam}: \`${m}\` weg (geen klassen met dit voorvoegsel)`);
        return "";
      }
      const naam = `KLASSEN_${(prefix + na).replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").toUpperCase()}${lookupTeller++ ? `_${lookupTeller}` : ""}`;
      const items = [...new Set(kandidaten)].map((k) => `  ${JSON.stringify(k.slice(pre.length, k.length - na.length || undefined))}: ${JSON.stringify(klasseTekst(k))},`);
      lookups.push(`const ${naam}: Record<string, string> = {\n${items.join("\n")}\n};`);
      templates.push(`${b.naam}: \`${m}\` -> ${naam}[…]`);
      return `\${${naam}[String(${expr})] ?? ""}`;
    });
    const statisch = nieuw.replace(/(^|[\s}])(lui-[\w-]*\w)(?=\s|$|\$)/g, (m, voor, k) => `${voor}${alleKlassen.has(k) || markeer.has(k) ? klasseTekst(k) : ""}`);
    return `\`${statisch}\``;
  });

  // Selectors in strings (".lui-x") -> markeerklasse
  code = code.replace(/(["'`][^"'`\n]*?)\.lui-([\w-]+)/g, (m, voor, k) => `${voor}.ui-${k}`);

  // Gewone strings
  code = code.replace(/(["'])((?:(?!\1)[^\\\n]|\\.)*)\1/g, (heel, q, binnen) => {
    if (!/(^|\s)lui-[\w-]+(\s|$)/.test(binnen)) return heel;
    if (/^lui-[\w-]+-$/.test(binnen)) return heel;
    const uit = zetTokensOm(binnen);
    return `"${uit.replace(/"/g, "'")}"`;
  });

  // Imports
  const diep = b.map === "motion" ? "../" : "";
  if (b.map === "motion") {
    code = code.replace(/from "\.\.\/components\/([\w-]+)"/g, (m, naam) =>
      omgezetNamen.has(`components/${naam}`) || HANDGESCHREVEN.has(naam) ? `from "../${naam}"` : `from "../../components/${naam}"`
    );
  }
  code = code
    .replace(/from "\.\.\/lib\/cn"/g, `from "${diep ? "../" : "./"}tw"`)
    .replace(/import \{ variants \} from "\.\.\/lib\/variants";/g, `import { variants } from "${diep ? "../" : "./"}tw";`)
    .replace(/from "\.\.\/lib\/([\w-]+)"/g, (m, naam) => (omgezetNamen.has(`lib/${naam}`) ? `from "${diep ? "../" : "./"}${naam}"` : m))
    .replace(/from "\.\.\/(lib|icons)\//g, `from "../${diep}$1/`)
    .replace(/from "\.\/([\w-]+)"/g, (m, naam) => {
      if (naam === "tw") return m;
      if (b.map === "lib" && naam === "cn") return `from "./tw"`;
      if (omgezetNamen.has(`lib/${naam}`) && b.map !== "lib") return m;
      const sleutelNaam = `${b.map}/${naam}`;
      if (omgezetNamen.has(sleutelNaam)) return m;
      return `from "../${diep}${b.map}/${naam}"`;
    })
;

  if (lookups.length) {
    // Na de laatste import invoegen.
    const imports = [...code.matchAll(/^import[^;]+;\s*$/gm)];
    const na = imports.length ? imports[imports.length - 1].index + imports[imports.length - 1][0].length : 0;
    code = `${code.slice(0, na)}\n\n/* Klassen per waarde (Tailwind-versie van de lui-…-modifiers). */\n${lookups.join("\n\n")}\n${code.slice(na)}`;
  }
  return herstel(code);
}

for (const b of omTeZetten) {
  const code = readFileSync(join(src, b.map, `${b.naam}.tsx`), "utf8");
  const uit = zetCodeOm(code, b);
  const pad = doelPad(b);
  mkdirSync(dirname(pad), { recursive: true });
  writeFileSync(pad, uit);
  const over = [...uit.matchAll(/(?<![\w-])lui-[\w-]+/g)].map((m) => m[0]).filter((k) => !k.startsWith("lui-fx") && !k.startsWith("lui-logout"));
  if (over.length) waarschuwingen.push(`${b.map}/${b.naam}: nog lui-verwijzingen: ${[...new Set(over)].slice(0, 6).join(", ")}`);
}

/* ------------------------------------------------------------------ */
/* 4. Keyframes naar tailwind.css                                       */
/* ------------------------------------------------------------------ */
const twCssPad = join(src, "styles/tailwind.css");
const BEGIN = "/* ==== Gegenereerd door scripts/css-naar-tailwind.mjs: keyframes van de componenten ==== */";
const EINDE = "/* ==== Einde gegenereerd ==== */";
let twCss = readFileSync(twCssPad, "utf8");
const i = twCss.indexOf(BEGIN);
if (i !== -1) twCss = twCss.slice(0, i).trimEnd() + "\n" + twCss.slice(twCss.indexOf(EINDE) + EINDE.length).trimStart();
const bestaand = new Set([...twCss.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
const nieuw = [...new Map(keyframes.map((k) => [k.match(/@(?:keyframes|property)\s+([\w-]+)/)?.[1] ?? k, k])).entries()]
  .filter(([naam]) => !bestaand.has(naam))
  .map(([, k]) => k);
twCss = `${twCss.trimEnd()}\n\n${BEGIN}\n${nieuw.join("\n")}\n${EINDE}\n`;
writeFileSync(twCssPad, twCss);

/* ------------------------------------------------------------------ */
/* 5. Klassenkaart voor de docs-demo's                                  */
/* ------------------------------------------------------------------ */
// Demo's gebruiken soms een losse lui-klasse (bv. lui-sidebar-panel) zonder component.
// build-html.mjs vervangt die in de Tailwind-demo's door deze utilities.
const kaart = Object.fromEntries([...alleKlassen].sort().map((k) => [k, klasseTekst(k)]).filter(([, t]) => t));
writeFileSync(join(root, "apps/docs/content/tailwind-klassen.generated.json"), JSON.stringify(kaart, null, 1) + "\n");

console.log(`omgezet: ${omTeZetten.length} bestanden · ${keyframes.length} keyframes/@property`);
for (const t of templates) console.log("  template", t);
for (const w_ of waarschuwingen) console.log("  ! ", w_);
