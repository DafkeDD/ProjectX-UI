/**
 * Mobiel (Pixel 7): elke componentpagina past in de breedte (geen horizontaal scrollen
 * van de hele pagina) en toont zijn demo's zonder JS-fouten.
 */
import { COMPONENTS, expect, test, wachtOpPagina } from "./helpers";

test.describe("mobiel", () => {
  for (const component of COMPONENTS) {
    test(component.slug, async ({ page, fouten }) => {
      void fouten;
      await page.goto(`/docs/componenten/${component.slug}`);
      await wachtOpPagina(page);
      await expect(page.locator(".docs-preview-stage")).toHaveCount(component.demos.length);
      const { breedte, scroll } = await page.evaluate(() => ({
        breedte: window.innerWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      expect(scroll, "pagina scrolt horizontaal").toBeLessThanOrEqual(breedte + 1);
    });
  }

  test("de navigatie opent op mobiel", async ({ page }) => {
    await page.goto("/docs");
    await wachtOpPagina(page);
    const knop = page.getByRole("button", { name: "Navigatie openen" });
    await knop.click();
    await expect(page.locator("a[href='/docs/componenten/button']").first()).toBeVisible();
  });
});
