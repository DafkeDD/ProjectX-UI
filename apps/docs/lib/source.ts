import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Leest de échte broncode van een demo, zodat het codevoorbeeld op de site
 * nooit kan afwijken van wat je ziet draaien.
 */
export function demoSource(key: string): string {
  try {
    const file = join(process.cwd(), "demos", `${key}.tsx`);
    return readFileSync(file, "utf8").replace(/^"use client";\n+/, "").trimEnd();
  } catch {
    return "";
  }
}

/** Leest een bestand uit packages/ui/src (voor "de code van dit component"). */
export function uiSource(relative: string): string {
  try {
    return readFileSync(join(process.cwd(), "../../packages/ui/src", relative), "utf8").trimEnd();
  } catch {
    return "";
  }
}

/** Statisch gerenderde HTML van een demo (zie scripts/build-html.mjs). */
export function htmlSource(style: "css" | "tailwind", key: string): string | undefined {
  try {
    return readFileSync(join(process.cwd(), "content/html", style, `${key}.html`), "utf8").trimEnd();
  } catch {
    return undefined;
  }
}

/**
 * Het Tailwind-bestand bij een bestand uit de catalogus:
 *   "button.tsx"           → "tailwind/button.tsx"
 *   "../motion/marquee.tsx" → "tailwind/motion/marquee.tsx"
 * Iconen, lib-hulpjes en .ts-bestanden hebben geen eigen Tailwind-versie: null.
 */
export function tailwindFile(file: string): string | null {
  if (!file.endsWith(".tsx")) return null;
  if (file.startsWith("../motion/")) return `tailwind/motion/${file.slice("../motion/".length)}`;
  if (file.startsWith("../")) return null;
  return `tailwind/${file}`;
}

/**
 * Bestaat er een Tailwind-versie van dit component? Ja als elk .tsx-bestand uit de
 * catalogus een tegenhanger in packages/ui/src/tailwind/ heeft. Een component zonder
 * eigen .css (bv. Icon) werkt in beide varianten hetzelfde.
 */
export function hasTailwindVersion(slug: string, files: string[] = [], root = join(process.cwd(), "../../packages/ui/src")): boolean {
  if (files.length === 0) return existsSync(join(root, "tailwind", `${slug}.tsx`));
  if (!files.some((file) => file.endsWith(".css"))) return true;
  const nodig = files.map(tailwindFile).filter((file): file is string => file !== null);
  return nodig.length > 0 && nodig.every((file) => existsSync(join(root, file)));
}
