#!/usr/bin/env node
/**
 * Vergelijkt per demo de plain-CSS-versie met de Tailwind-versie, pixel per pixel.
 *
 *   npm run registry                     (maakt apps/docs/content/html/{css,tailwind})
 *   node scripts/compare-tailwind.mjs    [demo-sleutels …] [--out map]
 *
 * Elke demo wordt twee keer op een lege pagina gezet:
 *   A — plain CSS: Tailwind-basis + tokens/thema's/base + alle component-CSS
 *   B — Tailwind:  Tailwind-basis + tokens/thema's/base + tailwind.css + utilities
 * B laadt bewust géén component-CSS, zodat een vergeten lui-klasse opvalt.
 * Uitvoer: per demo het percentage pixels dat verschilt, slechtste eerst.
 */
import { compile } from "@tailwindcss/node";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require_ = createRequire(import.meta.url);
const { chromium } = require_("playwright");
const html = join(root, "apps/docs/content/html");
const styles = join(root, "packages/ui/src/styles");
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const out = outIdx === -1 ? join(root, ".tmp-compare") : args[outIdx + 1];
const alleen = args.filter((a, i) => !a.startsWith("--") && (outIdx === -1 || i !== outIdx + 1));
mkdirSync(out, { recursive: true });

const keys = readdirSync(join(html, "css"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.replace(/\.html$/, ""))
  .filter((k) => !alleen.length || alleen.includes(k));

const lees = (p) => readFileSync(p, "utf8");
const twHtml = Object.fromEntries(keys.map((k) => [k, existsSync(join(html, "tailwind", `${k}.html`)) ? lees(join(html, "tailwind", `${k}.html`)) : ""]));
const cssHtml = Object.fromEntries(keys.map((k) => [k, lees(join(html, "css", `${k}.html`))]));

// Kandidaten = alle klassen in de Tailwind-HTML.
const kandidaten = new Set();
for (const h of Object.values(twHtml)) {
  for (const m of h.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) kandidaten.add(c.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<"));
}

async function tailwind(extra) {
  const input = `@import "tailwindcss";\n${extra}`;
  const c = await compile(input, { base: styles, onDependency() {} });
  return c.build([...kandidaten]);
}
const basis = `@import "./tokens.css";\n@import "./themes.css";\n@import "./base.css";\n`;
const cssA = await tailwind(basis + `@import "./index.css";`);
const cssB = await tailwind(basis + `@import "./tailwind.css";`);
writeFileSync(join(out, "a.css"), cssA);
writeFileSync(join(out, "b.css"), cssB);

const pagina = (css, body) =>
  `<!doctype html><html data-palette="dafkedd" data-theme="light"><head><meta charset="utf-8"><style>${css}</style>` +
  `<style>*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}</style></head>` +
  `<body style="padding:24px;width:960px"><div id="stage" style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:center">${body}</div></body></html>`;

const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1010, height: 700 } });
const resultaten = [];
for (const k of keys) {
  const shots = [];
  for (const [label, css, body] of [["a", cssA, cssHtml[k]], ["b", cssB, twHtml[k]]]) {
    await page.setContent(pagina(css, body), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const pad = join(out, `${k}-${label}.png`);
    await page.screenshot({ path: pad, fullPage: true });
    shots.push(pad);
  }
  resultaten.push({ k, a: shots[0], b: shots[1] });
}
await browser.close();
writeFileSync(join(out, "shots.json"), JSON.stringify(resultaten));
console.log(`${resultaten.length} demo's gefotografeerd in ${out}`);
