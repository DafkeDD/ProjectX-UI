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
