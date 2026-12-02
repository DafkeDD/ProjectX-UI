import { readFileSync } from "node:fs";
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
 * Bestaat er een Tailwind-versie van dit component (packages/ui/src/tailwind/<slug>.tsx)?
 * Een component zonder eigen .css (bv. Icon) werkt in beide varianten hetzelfde.
 */
export function hasTailwindVersion(slug: string, files: string[] = []): boolean {
  if (files.length > 0 && !files.some((file) => file.endsWith(".css"))) return true;
  try {
    readFileSync(join(process.cwd(), "../../packages/ui/src/tailwind", `${slug}.tsx`));
    return true;
  } catch {
    return false;
  }
}
