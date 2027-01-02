import { test as base, expect, type Page } from "@playwright/test";
import { COMPONENTS } from "../../apps/docs/content/catalog";

export { COMPONENTS, expect };
export type Framework = "react" | "html";
export type Stijl = "css" | "tailwind";
export const VARIANTEN: Array<{ framework: Framework; style: Stijl }> = [
  { framework: "react", style: "css" },
  { framework: "react", style: "tailwind" },
  { framework: "html", style: "css" },
  { framework: "html", style: "tailwind" },
];
export const PALETTES = ["dafkedd", "neutraal", "oceaan", "roos", "bos", "terra"] as const;

/**
 * test met een `fouten`-lijst: elke console.error en elke onopgevangen JS-fout op de pagina.
 * Na de test moet die lijst leeg zijn.
 */
export const test = base.extend<{ fouten: string[] }>({
  fouten: async ({ page }, use) => {
    const fouten: string[] = [];
    page.on("pageerror", (fout) => fouten.push(`pageerror: ${fout.message}`));
    page.on("console", (bericht) => {
      if (bericht.type() === "error") fouten.push(`console: ${bericht.text()}`);
    });
    await use(fouten);
    expect(fouten, "JS-fouten op de pagina").toEqual([]);
  },
});

/** Variant (React/HTML × CSS/Tailwind) en thema vastzetten vóór de pagina laadt. */
export async function zetVoorkeuren(
  page: Page,
  { variant, palette, theme }: { variant?: { framework: Framework; style: Stijl }; palette?: string; theme?: "light" | "dark" } = {}
) {
  await page.addInitScript(
    ({ variant, palette, theme }) => {
      if (variant) localStorage.setItem("docs-variant", JSON.stringify(variant));
      if (palette) localStorage.setItem("lui-theme-palette", palette);
      if (theme) localStorage.setItem("lui-theme", theme);
    },
    { variant, palette, theme }
  );
}

/**
 * Wacht tot de pagina gehydrateerd is en de previews er staan. De server stuurt altijd React + plain CSS; pas na het
 * hydrateren wisselt de pagina naar de bewaarde variant en komen er nieuwe previews. Op een trage computer is dat na
 * "networkidle", dus wachten we ook tot die variant gekozen staat.
 */
export async function wachtOpPagina(page: Page) {
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1").first()).toBeVisible();
  const keuze = page.locator(".docs-variant-switch [role=tab][aria-selected=true]");
  if ((await keuze.count()) === 0) return;
  const variant = await page.evaluate(() => JSON.parse(localStorage.getItem("docs-variant") ?? "null"));
  if (!variant) return;
  await expect(keuze).toHaveText([
    variant.framework === "html" ? "HTML" : "React / Next.js",
    variant.style === "tailwind" ? "Tailwind CSS" : /css/i,
  ], { timeout: 30_000 });
}
