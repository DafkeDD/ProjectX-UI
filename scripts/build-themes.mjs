// Genereert packages/ui/src/styles/themes.css uit de thema-definities hieronder.
// Draai: npm run themes   (gebeurt ook automatisch in npm run registry)
// Een thema zet je met data-palette="<naam>" op <html> of op een deel van de pagina.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const SLATE = {
  light: {
    bg: "#f7f8fa", "bg-grad": "radial-gradient(120% 120% at 50% 0%, #ffffff 0%, #f4f6f8 60%, #eef1f4 100%)",
    surface: "#ffffff", "surface-2": "#f9fafb", "surface-3": "#f1f3f5", "surface-hover": "#f4f6f8",
    border: "#e7e9ee", "border-strong": "#d6dae1", text: "#0f1729", "text-2": "#475063", "text-3": "#8a93a6", "text-inv": "#ffffff",
  },
  dark: {
    bg: "#0a0c10", "bg-grad": "radial-gradient(120% 120% at 50% 0%, #14181f 0%, #0d1015 55%, #08090d 100%)",
    surface: "#14171d", "surface-2": "#181c23", "surface-3": "#1e232b", "surface-hover": "#1b2027",
    border: "#262b34", "border-strong": "#333a45", text: "#eef1f6", "text-2": "#a7b0c0", "text-3": "#6b7484", "text-inv": "#0a0c10",
  },
};
const ZINC = {
  light: {
    bg: "#fafafa", "bg-grad": "linear-gradient(#fafafa, #fafafa)",
    surface: "#ffffff", "surface-2": "#fafafa", "surface-3": "#f4f4f5", "surface-hover": "#f4f4f5",
    border: "#e4e4e7", "border-strong": "#d4d4d8", text: "#09090b", "text-2": "#52525b", "text-3": "#a1a1aa", "text-inv": "#ffffff",
  },
  dark: {
    bg: "#09090b", "bg-grad": "linear-gradient(#09090b, #09090b)",
    surface: "#18181b", "surface-2": "#1c1c1f", "surface-3": "#27272a", "surface-hover": "#222225",
    border: "#27272a", "border-strong": "#3f3f46", text: "#fafafa", "text-2": "#a1a1aa", "text-3": "#71717a", "text-inv": "#09090b",
  },
};
const STONE = {
  light: {
    bg: "#fafaf9", "bg-grad": "radial-gradient(120% 120% at 50% 0%, #ffffff 0%, #faf8f7 60%, #f5f2f0 100%)",
    surface: "#ffffff", "surface-2": "#fafaf9", "surface-3": "#f5f5f4", "surface-hover": "#f5f5f4",
    border: "#e7e5e4", "border-strong": "#d6d3d1", text: "#1c1917", "text-2": "#57534e", "text-3": "#a8a29e", "text-inv": "#ffffff",
  },
  dark: {
    bg: "#0c0a09", "bg-grad": "radial-gradient(120% 120% at 50% 0%, #1c1917 0%, #110f0e 55%, #0a0908 100%)",
    surface: "#1c1917", "surface-2": "#201d1b", "surface-3": "#292524", "surface-hover": "#24201e",
    border: "#292524", "border-strong": "#44403c", text: "#fafaf9", "text-2": "#a8a29e", "text-3": "#78716c", "text-inv": "#0c0a09",
  },
};

// Terra: donkere pagina #191919 en warmbruin #2e211b (kleur 1 en 2 die Davey aanleverde).
const TERRA = {
  light: {
    bg: "#faf9f5", "bg-grad": "linear-gradient(#faf9f5, #faf9f5)",
    surface: "#ffffff", "surface-2": "#f5f0e8", "surface-3": "#ede5da", "surface-hover": "#f2ece3",
    border: "#e8e0d5", "border-strong": "#d6cbbd", text: "#191919", "text-2": "#4d4640", "text-3": "#8f867d", "text-inv": "#ffffff",
  },
  dark: {
    bg: "#191919", "bg-grad": "linear-gradient(#191919, #191919)",
    surface: "#1f1e1d", "surface-2": "#2e211b", "surface-3": "#3a2a22", "surface-hover": "#2a201b",
    border: "#302b27", "border-strong": "#45392f", text: "#f0efef", "text-2": "#bdb6af", "text-3": "#878079", "text-inv": "#191919",
  },
};

const accent = (l, d) => ({
  light: { accent: l[0], "accent-hover": l[1], "accent-active": l[2], "accent-fg": l[3], "accent-tint": l[4], "accent-tint-2": l[5], "accent-border": l[6] },
  dark: { accent: d[0], "accent-hover": d[1], "accent-active": d[2], "accent-fg": d[3], "accent-tint": d[4], "accent-tint-2": d[5], "accent-border": d[6] },
});
const radius = (xs, sm, md, lg, xl, xxl) => ({ "r-xs": `${xs}px`, "r-sm": `${sm}px`, "r-md": `${md}px`, "r-lg": `${lg}px`, "r-xl": `${xl}px`, "r-2xl": `${xxl}px` });
const font = (name) => ({ font: `"${name}", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif` });

export const THEMES = [
  {
    name: "dafkedd",
    label: "DafkeDD",
    description: "Het originele DafkeDD-design: teal-accent, slate-grijzen, Hanken Grotesk.",
    font: "Hanken Grotesk",
    colors: accent(
      ["#0d9488", "#0f766e", "#115e59", "#ffffff", "#f0fdfa", "#ccfbf1", "#99f6e4"],
      ["#2dd4bf", "#5eead4", "#99f6e4", "#04201d", "#0c2925", "#123e38", "#1c4f48"],
    ),
    neutrals: SLATE,
    shared: { ...radius(6, 8, 11, 14, 20, 26), ...font("Hanken Grotesk") },
  },
  {
    name: "neutraal",
    label: "Neutraal",
    description: "Sober zwart-wit met zinkgrijs, kleinere hoeken en Inter.",
    font: "Inter",
    colors: accent(
      ["#18181b", "#27272a", "#3f3f46", "#fafafa", "#f4f4f5", "#e4e4e7", "#d4d4d8"],
      ["#fafafa", "#e4e4e7", "#d4d4d8", "#18181b", "#27272a", "#3f3f46", "#52525b"],
    ),
    neutrals: ZINC,
    shared: { ...radius(4, 6, 8, 10, 14, 18), ...font("Inter") },
  },
  {
    name: "oceaan",
    label: "Oceaan",
    description: "Helder blauw op koele grijzen, met Plus Jakarta Sans.",
    font: "Plus Jakarta Sans",
    colors: accent(
      ["#2563eb", "#1d4ed8", "#1e40af", "#ffffff", "#eff6ff", "#dbeafe", "#bfdbfe"],
      ["#60a5fa", "#93c5fd", "#bfdbfe", "#0b1a33", "#0f1d33", "#142a4d", "#1e3a5f"],
    ),
    neutrals: SLATE,
    shared: { ...radius(6, 8, 10, 12, 18, 24), ...font("Plus Jakarta Sans") },
  },
  {
    name: "roos",
    label: "Roos",
    description: "Warm roze op steengrijs, extra ronde hoeken en Nunito.",
    font: "Nunito",
    colors: accent(
      ["#e11d48", "#be123c", "#9f1239", "#ffffff", "#fff1f2", "#ffe4e6", "#fecdd3"],
      ["#fb7185", "#fda4af", "#fecdd3", "#2a0a12", "#2a1117", "#3d1720", "#5a1f2c"],
    ),
    neutrals: STONE,
    shared: { ...radius(8, 10, 14, 18, 24, 30), ...font("Nunito") },
  },
  {
    name: "bos",
    label: "Bos",
    description: "Rustig smaragdgroen op steengrijs, met Manrope.",
    font: "Manrope",
    colors: accent(
      ["#059669", "#047857", "#065f46", "#ffffff", "#ecfdf5", "#d1fae5", "#a7f3d0"],
      ["#34d399", "#6ee7b7", "#a7f3d0", "#022c22", "#0b241c", "#0f3528", "#1a4a39"],
    ),
    neutrals: STONE,
    shared: { ...radius(6, 8, 11, 14, 20, 26), ...font("Manrope") },
  },
  {
    name: "terra",
    label: "Terra",
    description: "Warm terracotta op diep antraciet (#191919) met warmbruine vlakken (#2e211b), en Inter.",
    font: "Inter",
    colors: accent(
      ["#c96442", "#b4573a", "#9a4a31", "#ffffff", "#f8ede6", "#f1dccf", "#e6c2ad"],
      ["#d97757", "#e38b6d", "#eba287", "#191919", "#2e211b", "#3d2a20", "#5a3a2b"],
    ),
    neutrals: TERRA,
    shared: { ...radius(6, 8, 12, 16, 20, 26), ...font("Inter") },
  },
];

// Afgeleide tokens opnieuw zetten, zodat een thema ook op een deel van de pagina klopt
// (een var() in een custom property wordt opgelost waar hij gedeclareerd is).
const DERIVED = {
  light: {
    ring: "0 0 0 3.5px color-mix(in srgb, var(--accent) 22%, transparent)",
    "chart-1": "var(--accent)",
    "sidebar-ink": "color-mix(in srgb, var(--accent-active) 20%, var(--text))",
    "sidebar-ink-2": "color-mix(in srgb, var(--accent-active) 32%, var(--text))",
    "sidebar-ink-border": "color-mix(in srgb, var(--text-inv) 10%, transparent)",
    "sidebar-ink-text": "color-mix(in srgb, var(--text-inv) 72%, transparent)",
    "sidebar-ink-strong": "var(--text-inv)",
    "sidebar-ink-dim": "color-mix(in srgb, var(--text-inv) 48%, transparent)",
    "sidebar-ink-hover": "color-mix(in srgb, var(--text-inv) 8%, transparent)",
    "sidebar-ink-active": "color-mix(in srgb, var(--accent) 26%, transparent)",
    "sidebar-ink-accent": "var(--accent-tint-2)",
  },
  dark: {
    ring: "0 0 0 3.5px color-mix(in srgb, var(--accent) 28%, transparent)",
    "chart-1": "var(--accent)",
    "sidebar-ink": "color-mix(in srgb, var(--accent-active) 14%, var(--surface))",
    "sidebar-ink-2": "color-mix(in srgb, var(--accent-active) 20%, var(--surface-2))",
    "sidebar-ink-border": "var(--border)",
    "sidebar-ink-text": "var(--text-2)",
    "sidebar-ink-strong": "var(--text)",
    "sidebar-ink-dim": "var(--text-3)",
    "sidebar-ink-hover": "color-mix(in srgb, var(--text) 8%, transparent)",
    "sidebar-ink-active": "color-mix(in srgb, var(--accent) 18%, transparent)",
    "sidebar-ink-accent": "var(--accent)",
  },
};

const decls = (obj, indent = "  ") => Object.entries(obj).map(([k, v]) => `${indent}--${k}: ${v};`).join("\n");
const SYS = ':root:not([data-theme="light"]):not([data-theme="dark"])';

let css = `/* ============================================================
   Thema's (paletten) — GEGENEREERD door scripts/build-themes.mjs.
   Pas de definities daar aan en draai \`npm run themes\`.

   Gebruik:  <html data-palette="oceaan">  (of op een deel van de pagina)
   Licht/donker blijft via data-theme="light|dark" (of het systeem).
   Beschikbaar: ${THEMES.map((t) => t.name).join(", ")}
   ============================================================ */\n`;

for (const t of THEMES) {
  const p = `[data-palette="${t.name}"]`;
  css += `\n/* ---------- ${t.label} ---------- */\n`;
  css += `${p} {\n${decls(t.shared)}\n${decls(t.colors.light)}\n${decls(t.neutrals.light)}\n${decls(DERIVED.light)}\n}\n`;
  const dark = `${decls(t.colors.dark)}\n${decls(t.neutrals.dark)}\n${decls(DERIVED.dark)}`;
  css += `[data-theme="dark"]${p},\n[data-theme="dark"] ${p} {\n${dark}\n}\n`;
  css += `@media (prefers-color-scheme: dark) {\n  ${SYS}${p},\n  ${SYS} ${p} {\n${dark.replace(/^/gm, "  ")}\n  }\n}\n`;
}

writeFileSync(join(root, "packages/ui/src/styles/themes.css"), css);
writeFileSync(
  join(root, "packages/ui/src/styles/themes.json"),
  JSON.stringify(THEMES.map(({ name, label, description, font, colors }) => ({ name, label, description, font, accent: colors.light.accent, accentDark: colors.dark.accent })), null, 2) + "\n",
);
console.log(`thema's: ${THEMES.length} (${THEMES.map((t) => t.name).join(", ")})`);
