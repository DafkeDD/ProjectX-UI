/** Kleurthema's en licht/donker: attributen op <html>, en dat de kleuren echt veranderen. */
import { PALETTES, expect, test, wachtOpPagina, zetVoorkeuren } from "./helpers";

const accent = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());
const achtergrond = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe("thema's", () => {
  for (const palette of PALETTES) {
    for (const theme of ["light", "dark"] as const) {
      test(`${palette} · ${theme}`, async ({ page, fouten }) => {
        void fouten;
        await zetVoorkeuren(page, { palette, theme });
        await page.goto("/docs/componenten/button");
        await wachtOpPagina(page);
        const html = page.locator("html");
        await expect(html).toHaveAttribute("data-palette", palette);
        await expect(html).toHaveAttribute("data-theme", theme);
        expect(await accent(page)).not.toBe("");
      });
    }
  }

  test("elk kleurthema heeft een eigen accentkleur", async ({ page, fouten }) => {
    void fouten;
    const kleuren = new Set<string>();
    for (const palette of PALETTES) {
      await zetVoorkeuren(page, { palette });
      await page.goto("/docs/componenten/button");
      await wachtOpPagina(page);
      kleuren.add(await accent(page));
    }
    expect(kleuren.size).toBe(PALETTES.length);
  });

  test("donker thema maakt de achtergrond donker", async ({ browser }) => {
    const kleurBij = async (theme: "light" | "dark") => {
      const page = await browser.newPage();
      await zetVoorkeuren(page, { theme });
      await page.goto("/docs");
      await wachtOpPagina(page);
      const kleur = await achtergrond(page);
      await page.close();
      return kleur;
    };
    const licht = await kleurBij("light");
    const donker = await kleurBij("dark");
    const helderheid = (kleur: string) => (kleur.match(/\d+/g) ?? []).slice(0, 3).map(Number).reduce((a, b) => a + b, 0);
    expect(helderheid(donker)).toBeLessThan(helderheid(licht));
  });

  test("de thema-knop wisselt tussen licht en donker", async ({ page, fouten }) => {
    void fouten;
    await zetVoorkeuren(page, { theme: "light" });
    await page.goto("/docs");
    await wachtOpPagina(page);
    const voor = await page.locator("html").getAttribute("data-theme");
    await page.getByRole("button", { name: "Naar donkere modus" }).first().click();
    expect(voor).toBe("light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
