/** Interactie die alleen in een echte browser te zien is. */
import { expect, test, wachtOpPagina } from "./helpers";

test.describe("Dock radiaal", () => {
  test("icoon onder de muis groeit, de middenknop klapt het menu dicht", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/componenten/dock");
    await wachtOpPagina(page);
    const dock = page.locator(".lui-dock-radial").first();
    await dock.scrollIntoViewIfNeeded();
    const start = dock.getByRole("button", { name: "Start" });
    const voor = (await start.boundingBox())!.width;
    await start.hover();
    await expect.poll(async () => (await start.boundingBox())!.width).toBeGreaterThan(voor + 10);

    await dock.getByRole("button", { name: "Menu sluiten" }).click();
    await expect(dock).toHaveAttribute("data-state", "closed");
    await expect(dock.getByRole("button", { name: "Start" })).toHaveCount(0);
    // Dicht blijft enkel de middenknop over: de ronde schijf is weg.
    await expect
      .poll(() => dock.evaluate((el) => getComputedStyle(el, "::before").opacity))
      .toBe("0");
    await dock.getByRole("button", { name: "Menu openen" }).click();
    await expect(dock.getByRole("button", { name: "Start" })).toBeVisible();
  });
});

test.describe("Zoekvenster", () => {
  test("Ctrl+K opent het zoekvenster midden op het scherm en Enter opent de pagina", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs");
    await wachtOpPagina(page);
    await page.keyboard.press("Control+k");
    const venster = page.getByRole("dialog");
    await expect(venster).toBeVisible();
    await page.waitForTimeout(400); // inkomende animatie
    // Midden op het scherm: horizontaal gecentreerd.
    const vak = (await venster.boundingBox())!;
    const breedte = page.viewportSize()!.width;
    expect(Math.abs(vak.x + vak.width / 2 - breedte / 2), JSON.stringify({ vak, breedte })).toBeLessThan(4);
    await expect(venster.getByRole("textbox")).toBeFocused();
    await page.keyboard.type("radiaal");
    await expect(venster.getByRole("option", { name: "Dock" })).toHaveAttribute("data-active", "");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/componenten\/dock$/);
    await expect(venster).toHaveCount(0);
  });

  test("⌘K werkt ook en de knop toont ⌘K op een Mac", async ({ browser }) => {
    const context = await browser.newContext({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" });
    const page = await context.newPage();
    await page.addInitScript(() => Object.defineProperty(navigator, "platform", { get: () => "MacIntel" }));
    await page.goto("/docs");
    await wachtOpPagina(page);
    await expect(page.getByRole("button", { name: /Zoek/ }).first()).toContainText("⌘K");
    await page.keyboard.press("Meta+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await context.close();
  });
});

test.describe("CardCarousel", () => {
  test("Fold: de buren buigen echt in 3D en de knop wisselt van kaart", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/componenten/card-carousel");
    await wachtOpPagina(page);
    const carrousel = page.locator('[data-effect="fold"]').first();
    await carrousel.scrollIntoViewIfNeeded();
    await expect(carrousel.getByRole("group")).toHaveAccessibleName("Kaart 2 van 4");
    // Een buurkaart: de buitenste strook staat gedraaid en naar achteren, de kaart zelf is onzichtbaar.
    const buur = carrousel.locator("[data-lui-cc-slide]").first();
    await expect
      .poll(() => buur.evaluate((el) => getComputedStyle(el.lastElementChild!.firstElementChild!).transform))
      .toMatch(/^matrix3d/);
    await expect
      .poll(() => buur.evaluate((el) => getComputedStyle(el.firstElementChild!).opacity))
      .toBe("0");
    await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
    await expect(carrousel.getByRole("group")).toHaveAccessibleName("Kaart 3 van 4");
  });

  test("Dust: na een wissel tekent het canvas gekleurde deeltjes", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/componenten/card-carousel");
    await wachtOpPagina(page);
    const carrousel = page.locator('[data-effect="dust"]').first();
    await carrousel.scrollIntoViewIfNeeded();
    await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
    await expect(carrousel.getByRole("group")).toHaveAccessibleName("Kaart 4 van 4");
    const gekleurd = () =>
      carrousel.locator("canvas").evaluate((c: HTMLCanvasElement) => {
        const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n += 1;
        return n;
      });
    await expect.poll(gekleurd).toBeGreaterThan(200);
  });
});

test.describe("Northwind CRM-voorbeeld", () => {
  test("het menu wisselt van pagina en een factuur kan op betaald gezet worden", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/componenten/glass-panel");
    await wachtOpPagina(page);
    const menu = page.getByRole("navigation", { name: "Northwind-menu" });
    const demo = page.locator('[data-theme="dark"]').filter({ has: menu }).first();
    await demo.scrollIntoViewIfNeeded();
    await expect(demo.getByText("Acme Corp").first()).toBeVisible();

    await menu.getByRole("button", { name: "Team" }).click();
    await expect(demo.getByText("Ranglijst")).toBeVisible();
    // De standaardrol staat meteen in de keuzelijst, niet de placeholder.
    await expect(demo.getByRole("combobox", { name: "Rol" })).toHaveText("Verkoper");

    await menu.getByRole("button", { name: /^Facturen/ }).click();
    await expect(demo.getByText("Ranglijst")).toHaveCount(0);
    await demo.getByRole("button", { name: "INV-1040 van Kestrel Robotics tonen" }).click();
    const rij = demo.getByRole("row").filter({ hasText: "INV-1040" });
    await expect(rij).toContainText("open");
    await demo.getByRole("button", { name: "Betaald" }).click();
    await expect(rij).toContainText("betaald");
    await expect(demo.getByRole("button", { name: "Betaald" })).toBeDisabled();
  });
});
