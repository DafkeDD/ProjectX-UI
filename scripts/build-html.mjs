/**
 * Bouwt de HTML-varianten: elke React-demo wordt server-side gerenderd naar
 * statische HTML (renderToStaticMarkup). Zo komt de HTML-code op de docs-site
 * altijd exact overeen met wat het React-component rendert.
 *
 *   plain CSS → demos met @projectx/ui            → apps/docs/content/html/css/<demo>.html
 *   Tailwind  → demos met @projectx/ui/tailwind   → apps/docs/content/html/tailwind/<demo>.html
 *               (alleen voor componenten die al een Tailwind-versie hebben)
 *
 * Interactie (openen, slepen, toetsenbord) zit in React; de HTML is de opmaak.
 */
import { build } from "esbuild";
import { format } from "prettier";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const uiSrc = join(root, "packages/ui/src");
const docs = join(root, "apps/docs");
const outDir = join(docs, "content/html");
const tmp = join(root, ".tmp-html");

const demoKeys = readdirSync(join(docs, "demos"))
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => f.replace(/\.tsx$/, ""))
  .sort();

/** Welke componenten hebben al een Tailwind-versie (packages/ui/src/tailwind/<naam>.tsx)? */
const twDir = join(uiSrc, "tailwind");
const twComponents = existsSync(twDir)
  ? readdirSync(twDir).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, ""))
  : [];

rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

function entrySource(style) {
  const lines = [
    `import * as React from "react";`,
    `import { renderToStaticMarkup } from "react-dom/server";`,
    `import { ThemeProvider } from "@projectx/ui";`,
  ];
  const demoDir = style === "tailwind" ? "demos-tw" : "demos";
  demoKeys.forEach((key, i) => lines.push(`import D${i} from ${JSON.stringify(join(docs, demoDir, key + ".tsx"))};`));
  lines.push(`export const demos = { ${demoKeys.map((k, i) => `${JSON.stringify(k)}: D${i}`).join(", ")} };`);
  lines.push(`export function render(key) { return renderToStaticMarkup(React.createElement(ThemeProvider, { storageKey: null }, React.createElement(demos[key]))); }`);
  lines.push(`export const style = ${JSON.stringify(style)};`);
  return lines.join("\n");
}

/** Namen die een bronbestand exporteert (const/function/interface/type/class en export { … }). */
function exportNames(file) {
  const src = readFileSync(file, "utf8");
  const values = new Set();
  const types = new Set();
  for (const m of src.matchAll(/export\s+(?:declare\s+)?(const|let|function|interface|type|class|enum)\s+(\w+)/g)) {
    (m[1] === "interface" || m[1] === "type" ? types : values).add(m[2]);
  }
  for (const m of src.matchAll(/export\s*(type\s*)?\{([^}]+)\}/g)) {
    for (const part of m[2].split(",")) {
      const isType = Boolean(m[1]) || /^\s*type\s/.test(part);
      const name = part.trim().split(/\s+as\s+/).pop()?.replace(/^type\s+/, "").trim();
      if (name) (isType ? types : values).add(name);
    }
  }
  return { values: [...values], types: [...types] };
}

/**
 * apps/docs/lib/ui-tailwind.ts (gegenereerd): alles uit @projectx/ui, maar componenten met een
 * Tailwind-versie worden expliciet overschreven. Gebruikt door de docs én de HTML-build.
 */
const twIndexFile = join(docs, "lib/ui-tailwind.ts");
const twMotionIndexFile = join(docs, "lib/ui-tailwind-motion.ts");
const twMotionDir = join(twDir, "motion");
const twMotion = existsSync(twMotionDir)
  ? readdirSync(twMotionDir).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, ""))
  : [];

function writeIndex(file, basis, map, namen) {
  const lines = [
    "/* Automatisch gegenereerd door scripts/build-html.mjs — niet handmatig aanpassen. */",
    `export * from "${basis}";`,
  ];
  for (const name of namen) {
    const { values, types } = exportNames(join(map, name + ".tsx"));
    const rel = map === twDir ? name : `motion/${name}`;
    const from = `"../../../packages/ui/src/tailwind/${rel}"`;
    if (values.length) lines.push(`export { ${values.join(", ")} } from ${from};`);
    if (types.length) lines.push(`export type { ${types.join(", ")} } from ${from};`);
  }
  writeFileSync(file, lines.join("\n") + "\n");
}
function writeTailwindIndex() {
  writeIndex(twIndexFile, "@projectx/ui", twDir, twComponents);
  writeIndex(twMotionIndexFile, "@projectx/ui/motion", twMotionDir, twMotion);
}

/** Losse lui-klassen in een demo (zonder component) → Tailwind-utilities uit de klassenkaart. */
const klassenKaartPad = join(docs, "content/tailwind-klassen.generated.json");
const klassenKaart = existsSync(klassenKaartPad) ? JSON.parse(readFileSync(klassenKaartPad, "utf8")) : {};
function naarUtilities(src, kaart = klassenKaart) {
  return src.replace(/(?<![\w-])lui-[\w-]+(?![\w-])/g, (k) => kaart[k] ?? k);
}

/** apps/docs/demos-tw: kopieën van de demo's die de Tailwind-index importeren. */
function writeTailwindDemos() {
  const dir = join(docs, "demos-tw");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const key of demoKeys) {
    const src = readFileSync(join(docs, "demos", key + ".tsx"), "utf8").replace(/^((?:import\b|\}).*)from "@projectx\/ui"/gm, '$1from "@/lib/ui-tailwind"')
      .replace(/^((?:import\b|\}).*)from "@projectx\/ui\/motion"/gm, '$1from "@/lib/ui-tailwind-motion"');
    writeFileSync(join(dir, key + ".tsx"), naarUtilities(src));
  }
  const ident = (k) => "D_" + k.replace(/[^a-zA-Z0-9]/g, "_");
  writeFileSync(
    join(dir, "index.ts"),
    [
      "/* Automatisch gegenereerd door scripts/build-html.mjs — niet handmatig aanpassen. */",
      '"use client";',
      'import type { ComponentType } from "react";',
      ...demoKeys.map((k) => `import ${ident(k)} from "./${k}";`),
      "",
      "export const TW_DEMOS: Record<string, ComponentType> = {",
      ...demoKeys.map((k) => `  ${JSON.stringify(k)}: ${ident(k)},`),
      "};",
      "",
    ].join("\n"),
  );
}
writeTailwindIndex();
writeTailwindDemos();

async function bundle(style) {
  const entry = join(tmp, `entry-${style}.tsx`);
  writeFileSync(entry, entrySource(style));
  const outfile = join(tmp, `bundle-${style}.mjs`);
  const uiIndex = join(uiSrc, "index.ts");
  await build({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile,
    jsx: "automatic",
    logLevel: "error",
    external: ["react", "react-dom", "react/*", "react-dom/*", "motion", "motion/*"],
    alias: {
      "@projectx/ui/motion": join(uiSrc, "motion/index.ts"),
      "@projectx/ui": uiIndex,
      "@/lib/ui-tailwind-motion": twMotionIndexFile,
      "@/lib/ui-tailwind": twIndexFile,
    },
    nodePaths: [join(root, "node_modules")],
  });
  return import(pathToFileURL(outfile).href);
}

/** Maakt de HTML leesbaar met Prettier. */
async function pretty(html) {
  return format(html, { parser: "html", printWidth: 100, htmlWhitespaceSensitivity: "css" });
}

/** public/projectx-ui.css: alle tokens, thema's, base en componenten in één bestand (voor plain HTML). */
function writeCssBundle() {
  const index = readFileSync(join(uiSrc, "styles/index.css"), "utf8");
  const parts = ["/* ProjectX UI — alles-in-één stylesheet. Gegenereerd door scripts/build-html.mjs. */"];
  for (const m of index.matchAll(/^@import\s+"(\.[^"]+)";/gm)) {
    parts.push(readFileSync(join(uiSrc, "styles", m[1]), "utf8"));
  }
  mkdirSync(join(docs, "public"), { recursive: true });
  writeFileSync(join(docs, "public/projectx-ui.css"), parts.join("\n"));
}
writeCssBundle();

const result = {};
for (const style of ["css", "tailwind"]) {
  const dir = join(outDir, style);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  if (style === "tailwind" && twComponents.length === 0) { result[style] = []; continue; }
  const mod = await bundle(style);
  const ok = [];
  const fouten = [];
  for (const key of demoKeys) {
    try {
      const html = mod.render(key);
      writeFileSync(join(dir, `${key}.html`), await pretty(html));
      ok.push(key);
    } catch (error) {
      fouten.push(`${key}: ${String(error?.message ?? error).split("\n")[0]}`);
    }
  }
  result[style] = ok;
  if (fouten.length) console.warn(`html (${style}): ${fouten.length} demo's konden niet statisch renderen:\n  ` + fouten.join("\n  "));
}
writeFileSync(join(outDir, "index.json"), JSON.stringify({ tailwindComponents: twComponents.sort(), ...result }, null, 2) + "\n");
rmSync(tmp, { recursive: true, force: true });
console.log(`html: ${result.css.length} demo's (plain CSS) · ${result.tailwind.length} demo's (Tailwind, ${twComponents.length} componenten)`);
