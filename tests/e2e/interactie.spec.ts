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
