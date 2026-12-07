/**
 * Mobiel (Pixel 7): elke pagina past in de breedte (geen horizontaal scrollen
 * van de hele pagina) en toont zijn demo's zonder JS-fouten.
 */
import type { Page } from "@playwright/test";
import { COMPONENTS, VARIANTEN, expect, test, wachtOpPagina, zetVoorkeuren } from "./helpers";

/**
 * Hoeveel de pagina breder is dan het scherm. Vergelijk met de ingestelde breedte, niet met
 * window.innerWidth: op een gsm groeit innerWidth mee met te brede inhoud (de browser zoomt uit).
 */
async function teBreed(page: Page) {
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  return scroll - page.viewportSize()!.width;
}

test.describe("mobiel", () => {
  for (const component of COMPONENTS) {
    test(component.slug, async ({ page, fouten }) => {
      void fouten;
      await page.goto(`/docs/componenten/${component.slug}`);
      await wachtOpPagina(page);
      await expect(page.locator(".docs-preview-stage")).toHaveCount(component.demos.length);
      expect(await teBreed(page), "pagina scrolt horizontaal").toBeLessThanOrEqual(1);
    });
  }

  for (const pad of ["/", "/docs", "/docs/installatie", "/docs/theming", "/docs/voorbeelden"]) {
    test(`pagina ${pad} past in de breedte, ook op een smalle gsm`, async ({ page, fouten }) => {
      void fouten;
      for (const breedte of [412, 360]) {
        await page.setViewportSize({ width: breedte, height: 780 });
        await page.goto(pad);
        await wachtOpPagina(page);
        expect(await teBreed(page), `${pad} op ${breedte}px`).toBeLessThanOrEqual(1);
      }
    });
  }

  test("de startpagina past ook als het lettertype breder uitvalt (ander systeemfont)", async ({ page }) => {
    // In CI viel de bovenbalk 10px te breed uit op 412px: daar is de tekst breder dan lokaal.
    // DejaVu Sans (standaard op Linux) is breder dan Hanken Grotesk en bootst dat na.
    await page.setViewportSize({ width: 412, height: 780 });
    await page.goto("/");
    await wachtOpPagina(page);
    await page.addStyleTag({ content: '.docs-topbar * { font-family: "DejaVu Sans", "Verdana", sans-serif !important; }' });
    expect(await teBreed(page), "/ op 412px met bredere tekst").toBeLessThanOrEqual(1);
  });

  test("de bovenbalk past op 360px en de zoekknop heeft een naam", async ({ page }) => {
    for (const pad of ["/", "/docs/componenten/button"]) {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(pad);
      await wachtOpPagina(page);
      const knoppen = page.locator("header").getByRole("button").or(page.locator("header").getByRole("link"));
      for (const knop of await knoppen.all()) {
        if (!(await knop.isVisible())) continue;
        const vak = (await knop.boundingBox())!;
        expect(vak.x + vak.width, `${pad}: ${await knop.textContent()}`).toBeLessThanOrEqual(361);
      }
      const zoeken = page.locator("header").getByRole("button", { name: "Zoek een component of pagina…" });
      await zoeken.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
    }
  });

  test("een demo die breder is dan het scherm kan je opzij schuiven", async ({ page }) => {
    await page.goto("/docs/componenten/period-nav");
    await wachtOpPagina(page);
    const podium = page.locator(".docs-preview-stage").first();
    const vandaag = podium.getByRole("button", { name: "Vandaag" }).first();
    // Met de vinger te verschuiven, niet gewoon afgesneden.
    expect(await podium.evaluate((element) => getComputedStyle(element).overflowX)).toMatch(/auto|scroll/);
    await podium.evaluate((element) => (element.scrollLeft = element.scrollWidth));
    const vak = (await vandaag.boundingBox())!;
    expect(vak.x + vak.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  for (const variant of VARIANTEN) {
    test(`de Table-demo wordt kaartjes op gsm (${variant.framework} + ${variant.style})`, async ({ page }) => {
      await zetVoorkeuren(page, { variant });
      await page.goto("/docs/componenten/table");
      await wachtOpPagina(page);
      const tabel = page.locator(".docs-preview-stage table").first();
      // Elke cel, ook de laatste kolom, staat binnen het scherm: niets om opzij te scrollen.
      const cel = tabel.locator("td[data-label='Per maand']").first();
      await cel.scrollIntoViewIfNeeded();
      const vak = (await cel.boundingBox())!;
      expect(vak.x + vak.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      // De kolomnaam staat bij de waarde.
      expect(await cel.evaluate((element) => getComputedStyle(element, "::before").content)).toBe('"Per maand"');
      await expect(tabel.getByRole("columnheader").first()).not.toBeInViewport();
    });
  }

  test("de API-tabel en de tokentabel passen op gsm", async ({ page }) => {
    for (const [pad, label] of [["/docs/componenten/button", "Omschrijving"], ["/docs/theming", "Donker"]]) {
      await page.goto(pad);
      await wachtOpPagina(page);
      const cel = page.locator(`td[data-label='${label}']`).first();
      await cel.scrollIntoViewIfNeeded();
      const vak = (await cel.boundingBox())!;
      expect(vak.x + vak.width, pad).toBeLessThanOrEqual(page.viewportSize()!.width);
      const scroll = await cel.evaluate((element) => {
        const container = element.closest(".lui-table-scroll, [class*='overflow-x-auto']")!;
        return container.scrollWidth - container.clientWidth;
      });
      expect(scroll, `${pad}: tabel scrolt opzij`).toBeLessThanOrEqual(1);
    }
  });

  test("lange types en notities lopen niet buiten beeld", async ({ page }) => {
    for (const slug of ["fieldset", "eid-status"]) {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(`/docs/componenten/${slug}`);
      await wachtOpPagina(page);
      expect(await teBreed(page), slug).toBeLessThanOrEqual(1);
    }
  });

  test("de navigatie opent op mobiel", async ({ page }) => {
    await page.goto("/docs");
    await wachtOpPagina(page);
    const knop = page.getByRole("button", { name: "Navigatie openen" });
    await knop.click();
    await expect(page.locator("a[href='/docs/componenten/button']").first()).toBeVisible();
  });

  test("de open navigatie gaat weer dicht: sluitknop, klik ernaast, Escape en na een keuze", async ({ page }) => {
    await page.goto("/docs");
    await wachtOpPagina(page);
    // includeHidden: een dichte navigatie zit (terecht) niet meer in de toegankelijkheidsboom.
    const nav = page.getByRole("navigation", { name: "Documentatie", includeHidden: true });
    const openen = page.getByRole("button", { name: "Navigatie openen" });
    const binnenBeeld = async () => {
      const vak = await nav.boundingBox();
      return vak !== null && vak.x + vak.width > 1;
    };

    await openen.click();
    await expect.poll(binnenBeeld).toBe(true);
    // 1. De sluitknop in de navigatie.
    await nav.getByRole("button", { name: "Navigatie sluiten" }).click();
    await expect.poll(binnenBeeld).toBe(false);
    // Dicht = echt weg: niet zichtbaar en niet bereikbaar met Tab.
    await expect(nav).toBeHidden();

    // 2. Een tik op de verduisterde pagina ernaast.
    await openen.click();
    await expect.poll(binnenBeeld).toBe(true);
    const breedte = page.viewportSize()!.width;
    await page.mouse.click(breedte - 10, 400);
    await expect.poll(binnenBeeld).toBe(false);

    // 3. Escape.
    await openen.click();
    await expect.poll(binnenBeeld).toBe(true);
    await page.keyboard.press("Escape");
    await expect.poll(binnenBeeld).toBe(false);

    // 4. Een pagina kiezen sluit de navigatie ook.
    await openen.click();
    await expect.poll(binnenBeeld).toBe(true);
    await nav.locator("a[href='/docs/componenten/button']").first().click();
    await expect(page).toHaveURL(/\/docs\/componenten\/button$/);
    await expect.poll(binnenBeeld).toBe(false);
  });
});

/** Elke zijbalk in de docs: op gsm een menuknop die hem helemaal in beeld schuift, sluiten met de knop of Escape. */
test.describe("mobiel: zijbalken", () => {
  for (const pad of ["/docs/componenten/sidebar", "/docs/componenten/app-shell", "/docs/voorbeelden"]) {
    for (const style of ["css", "tailwind"] as const) {
      test(`${pad} (${style})`, async ({ page, fouten }) => {
        void fouten;
        await zetVoorkeuren(page, { variant: { framework: "react", style } });
        await page.goto(pad);
        await wachtOpPagina(page);
        // Elke shell apart: een voorbeeld kan er meerdere bevatten (bv. drie gsm-kaders).
        const stages = page.locator(".docs-preview-stage [data-mobile-mode]").filter({ has: page.locator(":scope > aside") });
        const aantal = await stages.count();
        expect(aantal).toBeGreaterThan(0);
        const breed = page.viewportSize()!.width;
        for (let i = 0; i < aantal; i++) {
          const stage = stages.nth(i);
          const zijbalk = stage.locator(":scope > aside");
          const menu = stage.getByRole("button", { name: "Menu openen" });
          await menu.scrollIntoViewIfNeeded();
          await menu.click();
          const sluit = zijbalk.getByRole("button", { name: "Menu sluiten" });
          await expect(sluit).toBeFocused();
          await expect.poll(async () => (await zijbalk.boundingBox())!.x).toBeGreaterThanOrEqual(-1);
          const vak = (await zijbalk.boundingBox())!;
          expect(vak.x + vak.width).toBeLessThanOrEqual(breed + 1);
          await page.keyboard.press("Escape");
          await expect(menu).toHaveAttribute("aria-expanded", "false");
          await expect(menu).toBeFocused();
          // De sluitknop ligt bovenop de inhoud en is echt aanklikbaar.
          await menu.click();
          await sluit.click();
          await expect(menu).toHaveAttribute("aria-expanded", "false");
          // Dicht is het menu weg: niet meer zichtbaar en niet meer bereikbaar met Tab.
          await expect(zijbalk).toBeHidden();
        }
      });
    }
  }
});
