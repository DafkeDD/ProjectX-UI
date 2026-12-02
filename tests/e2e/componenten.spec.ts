/**
 * Elke componentpagina, in alle vier varianten: React/HTML × plain CSS/Tailwind.
 * Per variant: titel, één preview per demo, iets zichtbaars in elke preview,
 * geen "Tailwind-versie volgt" en geen JS-fouten.
 */
import { COMPONENTS, VARIANTEN, expect, test, wachtOpPagina, zetVoorkeuren } from "./helpers";

for (const component of COMPONENTS) {
  test.describe(component.name, () => {
    for (const variant of VARIANTEN) {
      test(`${variant.framework} + ${variant.style}`, async ({ page, fouten }) => {
        void fouten;
        await zetVoorkeuren(page, { variant });
        const antwoord = await page.goto(`/docs/componenten/${component.slug}`);
        expect(antwoord?.status()).toBe(200);
        await wachtOpPagina(page);

        await expect(page.locator("h1.docs-title")).toHaveText(component.name);
        await expect(page.getByText("Tailwind-versie volgt")).toHaveCount(0);

        const stages = page.locator(".docs-preview-stage");
        await expect(stages).toHaveCount(component.demos.length);
        for (let i = 0; i < component.demos.length; i += 1) {
          const stage = stages.nth(i);
          // Er moet echt iets staan: een element met afmetingen, geen lege of "ontbrekende" demo.
          const inhoud = await stage.evaluate((el) => {
            const kinderen = [...el.querySelectorAll("*")];
            return {
              elementen: kinderen.length,
              zichtbaar: kinderen.some((k) => {
                const r = k.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              }),
              tekst: el.textContent ?? "",
            };
          });
          expect(inhoud.elementen, `demo ${component.demos[i].key} is leeg`).toBeGreaterThan(0);
          expect(inhoud.zichtbaar, `demo ${component.demos[i].key} toont niets`).toBe(true);
          expect(inhoud.tekst).not.toMatch(/Demo “.*” niet gevonden|Geen HTML-versie voor deze demo/);
        }
        if (variant.framework === "html") {
          await expect(page.locator(".docs-html-stage")).toHaveCount(component.demos.length);
        }
      });
    }

    test("code-tab toont de broncode", async ({ page, fouten }) => {
      void fouten;
      await page.goto(`/docs/componenten/${component.slug}`);
      await wachtOpPagina(page);
      const eerste = page.locator(".docs-preview").first();
      await eerste.getByRole("tab", { name: /code/i }).click();
      await expect(eerste.locator("pre")).toContainText(/\S/);
    });
  });
}
