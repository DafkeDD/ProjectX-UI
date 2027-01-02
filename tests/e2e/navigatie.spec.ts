/** De vaste pagina's, elke link in de navigatie, de vier talen en het zoeken naar componenten. */
import { version } from "../../apps/docs/package.json";
import { COMPONENTS, expect, test, wachtOpPagina, zetVoorkeuren } from "./helpers";

const PAGINAS = ["/", "/docs", "/docs/installatie", "/docs/theming", "/docs/voorbeelden"];

test.describe("navigatie", () => {
  test("de bovenbalk toont het echte versienummer", async ({ page }) => {
    for (const pad of ["/", "/docs"]) {
      await page.goto(pad);
      await wachtOpPagina(page);
      await expect(page.locator("header").getByText(`v${version}`, { exact: true })).toBeVisible();
    }
  });

  for (const pad of PAGINAS) {
    test(`${pad} laadt zonder fouten`, async ({ page, fouten }) => {
      void fouten;
      const antwoord = await page.goto(pad);
      expect(antwoord?.status()).toBe(200);
      await wachtOpPagina(page);
    });
  }

  test("elke interne link op de docs-pagina's werkt", async ({ page, request }) => {
    const links = new Set<string>();
    for (const pad of PAGINAS) {
      await page.goto(pad);
      await wachtOpPagina(page);
      for (const href of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""))) {
        links.add(href.split("#")[0]);
      }
    }
    expect(links.size).toBeGreaterThan(COMPONENTS.length);
    const kapot: string[] = [];
    for (const link of links) {
      const antwoord = await request.get(link);
      if (antwoord.status() >= 400) kapot.push(`${link} → ${antwoord.status()}`);
    }
    expect(kapot).toEqual([]);
  });

  test("elke component uit de catalogus staat in de navigatie", async ({ page }) => {
    await page.goto("/docs");
    await wachtOpPagina(page);
    const hrefs = new Set(await page.locator("a[href^='/docs/componenten/']").evaluateAll((as) => as.map((a) => a.getAttribute("href"))));
    const ontbreekt = COMPONENTS.filter((c) => !hrefs.has(`/docs/componenten/${c.slug}`)).map((c) => c.slug);
    expect(ontbreekt).toEqual([]);
  });

  for (const [taal, tekst] of [
    ["nl", "Aan de slag"],
    ["fr", "Pour commencer"],
    ["en", "Getting started"],
    ["de", "Erste Schritte"],
  ] as const) {
    test(`taal ${taal}`, async ({ page, context, fouten, baseURL }) => {
      void fouten;
      await context.addCookies([{ name: "NEXT_LOCALE", value: taal, url: baseURL! }]);
      await page.goto("/docs");
      await wachtOpPagina(page);
      await expect(page.locator("html")).toHaveAttribute("lang", taal);
      await expect(page.getByText(tekst, { exact: true }).first()).toBeVisible();
    });
  }
});

test("het zoekveld in de navigatie heeft een kruisje dat het veld leegmaakt", async ({ page, fouten }) => {
  void fouten;
  await page.goto("/docs");
  await wachtOpPagina(page);
  const veld = page.getByRole("navigation").getByRole("textbox");
  await expect(page.getByRole("button", { name: "Zoekterm wissen" })).toHaveCount(0);
  await veld.fill("dock");
  await expect(page.getByRole("navigation").getByRole("link", { name: /^Button/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Zoekterm wissen" }).click();
  await expect(veld).toHaveValue("");
  await expect(page.getByRole("navigation").getByRole("link", { name: /^Button/ })).toBeVisible();
});

test("de startpagina heeft de zoekknop ook bij alle componenten, en Ctrl+K opent maar één venster", async ({ page, fouten }) => {
  void fouten;
  await page.goto("/");
  await wachtOpPagina(page);
  const knoppen = page.getByRole("button", { name: /Zoek een component of pagina/ });
  await expect(knoppen).toHaveCount(2);
  await knoppen.nth(1).click();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(1);
});

test("de themapagina toont de uitleg over data-palette, niet de sleutel", async ({ page, fouten }) => {
  void fouten;
  await page.goto("/docs/theming");
  await wachtOpPagina(page);
  const uitleg = page.locator(".docs-section-desc").filter({ hasText: "data-palette" });
  await expect(uitleg).toContainText("<html>");
  await expect(page.getByText("themesDesc")).toHaveCount(0);
  // Ook elders op de pagina geen letterlijke &lt;html&gt;.
  await expect(page.locator("body")).not.toContainText("&lt;");
});

test("op een trage computer wacht wachtOpPagina tot de bewaarde variant er staat", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await zetVoorkeuren(page, { variant: { framework: "react", style: "tailwind" } });
  await page.goto("/docs/voorbeelden");
  await wachtOpPagina(page);
  // Geen enkele knop komt nog uit de plain-CSS-versie.
  expect(await page.locator(".docs-preview-stage .lui-btn").count()).toBe(0);
});
