/** Interactie die alleen in een echte browser te zien is. */
import { VARIANTEN, expect, test, wachtOpPagina, zetVoorkeuren } from "./helpers";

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
    await expect.poll(() => dock.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("0");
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
    const context = await browser.newContext({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
    });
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
    await expect.poll(() => buur.evaluate((el) => getComputedStyle(el.firstElementChild!).opacity)).toBe("0");
    await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
    await expect(carrousel.getByRole("group")).toHaveAccessibleName("Kaart 3 van 4");
  });

  for (const variant of VARIANTEN.filter((v) => v.framework === "react")) {
    test(`Fold (${variant.style}): tijdens het verschuiven is een kaart nooit doorzichtig`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant });
      await page.goto("/docs/componenten/card-carousel");
      await wachtOpPagina(page);
      const carrousel = page.locator('[data-effect="fold"]').first();
      await carrousel.scrollIntoViewIfNeeded();
      // Halfdoorzichtige stroken of een halfdoorzichtige kaart lieten de kaart erachter door de voorste schijnen.
      await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
      const metingen = await carrousel.evaluate(async (el) => {
        const uit: string[] = [];
        const start = performance.now();
        while (performance.now() - start < 900) {
          await new Promise(requestAnimationFrame);
          for (const slide of Array.from(el.querySelectorAll<HTMLElement>("[data-lui-cc-slide]"))) {
            const strook = getComputedStyle(slide.lastElementChild!.firstElementChild!).opacity;
            const kaart = getComputedStyle(slide.firstElementChild!).opacity;
            if (Number(strook) > 0 && Number(strook) < 1) uit.push(`strook ${strook}`);
            if (Number(kaart) > 0 && Number(kaart) < 1 && Number(strook) < 1) uit.push(`kaart ${kaart} zonder stroken`);
          }
        }
        return uit;
      });
      expect(metingen).toEqual([]);
    });
  }

  for (const variant of VARIANTEN.filter((v) => v.framework === "react")) {
    test(`Fold (${variant.style}): de schaduw blijft onder de kaart tijdens het verschuiven`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant });
      await page.goto("/docs/componenten/card-carousel");
      await wachtOpPagina(page);
      const carrousel = page.locator('[data-effect="fold"]').first();
      await carrousel.scrollIntoViewIfNeeded();
      const schaduw = (slide: Element) => {
        const stijl = getComputedStyle(slide.lastElementChild!, "::before");
        return { opacity: Number(stijl.opacity), shadow: stijl.boxShadow };
      };
      // In rust heeft alleen de echte kaart een schaduw: geen dubbele schaduw.
      const rust = await carrousel.evaluate((el, fn) => {
        const meet = new Function(`return (${fn})`)() as typeof schaduw;
        return meet(el.querySelector("[data-active]")!);
      }, schaduw.toString());
      expect(rust.shadow === "none" ? 0 : rust.opacity).toBe(0);
      // Animaties op kwart snelheid: zo vallen er ook op een trage CI-runner genoeg frames
      // in het korte laatste stuk van de overgang.
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Animation.enable");
      await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.25 });
      await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
      // Onderweg, terwijl de stroken de kaart vervangen, staat er wel een schaduw onder.
      const onderweg = await carrousel.evaluate(async (el, fn) => {
        const meet = new Function(`return (${fn})`)() as typeof schaduw;
        const uit: number[] = [];
        const start = performance.now();
        while (performance.now() - start < 3600) {
          await new Promise(requestAnimationFrame);
          const actief = el.querySelector<HTMLElement>("[data-active]")!;
          const kaartWeg = getComputedStyle(actief.firstElementChild!).opacity === "0";
          const buiging = Number(getComputedStyle(actief).getPropertyValue("--lui-cc-bend"));
          // Het laatste stuk: de kaart is bijna recht maar nog niet terug.
          if (kaartWeg && buiging < 0.2) {
            const m = meet(actief);
            uit.push(m.shadow === "none" ? 0 : m.opacity);
          }
        }
        return uit;
      }, schaduw.toString());
      expect(onderweg.length).toBeGreaterThan(3);
      expect(Math.min(...onderweg)).toBeGreaterThan(0.5);
    });
  }

  for (const variant of VARIANTEN.filter((v) => v.framework === "react")) {
    test(`Fold (${variant.style}): de echte kaart komt terug terwijl hij nog schuift, niet na afloop`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant });
      await page.goto("/docs/componenten/card-carousel");
      await wachtOpPagina(page);
      const carrousel = page.locator('[data-effect="fold"]').first();
      await carrousel.scrollIntoViewIfNeeded();
      await carrousel.getByRole("button", { name: "Volgende kaart" }).click();
      // Wisselen de stroken pas op het einde naar de echte kaart, dan verspringt de tekst
      // een fractie nadat alles stilstaat. Die wissel moet vallen terwijl de kaart nog beweegt.
      const { terug, stil } = await carrousel.evaluate(async (el) => {
        const start = performance.now();
        let terug = -1;
        let stil = -1;
        while (performance.now() - start < 1200 && stil < 0) {
          await new Promise(requestAnimationFrame);
          const actief = el.querySelector<HTMLElement>("[data-active]")!;
          const nu = performance.now() - start;
          if (terug < 0 && getComputedStyle(actief.firstElementChild!).opacity === "1") terug = nu;
          if (actief.getAnimations().filter((a) => a.playState === "running").length === 0) stil = nu;
        }
        return { terug, stil };
      });
      expect(terug).toBeGreaterThan(0);
      expect(stil - terug, JSON.stringify({ terug, stil })).toBeGreaterThan(150);
    });
  }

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

    await menu.getByRole("button", { name: /^Berichten/ }).click();
    const gesprekken = demo.getByRole("list", { name: "Gesprekken" });
    await gesprekken.getByRole("listitem", { name: /Jonah Kim/ }).click();
    await expect(demo.getByRole("log")).toContainText("aankoopgesprek");
    await demo.getByRole("textbox", { name: "Bericht aan Jonah…" }).fill("Ik ben erbij");
    await demo.getByRole("button", { name: "Versturen" }).click();
    await expect(demo.getByRole("log")).toContainText("Ik ben erbij");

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

test.describe("Chat", () => {
  for (const breedte of [1280, 390]) {
    test(`Messenger-stijl op ${breedte}px: versturen geeft vinkjes die blauw worden, smal is er een terugknop`, async ({
      page,
      fouten,
    }) => {
      void fouten;
      await page.setViewportSize({ width: breedte, height: 900 });
      await page.goto("/docs/componenten/chat");
      await wachtOpPagina(page);
      const chat = page.locator('[data-look="messenger"]').first();
      await chat.scrollIntoViewIfNeeded();
      const smal = (await chat.boundingBox())!.width <= 560;
      if (smal) {
        // Smal: eerst de lijst, na een keuze het gesprek met een terugknop.
        await expect(chat.getByRole("log")).toBeHidden();
        await chat.getByRole("listitem", { name: /^Lien/ }).click();
        await expect(chat.getByRole("list", { name: "Gesprekken" })).toBeHidden();
        await chat.getByRole("button", { name: "Terug naar gesprekken" }).click();
        await expect(chat.getByRole("list", { name: "Gesprekken" })).toBeVisible();
        await chat.getByRole("listitem", { name: /^Familie/ }).click();
      } else {
        await expect(chat.getByRole("button", { name: "Terug naar gesprekken" })).toBeHidden();
      }
      const veld = chat.getByRole("textbox", { name: "Bericht" });
      await expect(chat.getByRole("button", { name: "Spraakbericht opnemen" })).toBeVisible();
      await veld.fill("Tot zondag!");
      await chat.getByRole("button", { name: "Versturen" }).click();
      const bel = chat.locator('[data-from="me"]').filter({ hasText: "Tot zondag!" });
      await expect(bel).toContainText("Verzonden");
      await expect(bel).toContainText("Gelezen");
      const kleur = await bel.locator('[data-receipt="read"]').evaluate((el) => getComputedStyle(el).color);
      const blauw = await chat.evaluate((el) => {
        const proef = document.createElement("span");
        proef.style.color = "var(--blue)";
        el.appendChild(proef);
        const waarde = getComputedStyle(proef).color;
        proef.remove();
        return waarde;
      });
      expect(kleur).toBe(blauw);
      expect(smal).toBe(breedte < 600);
    });
  }

  test("Community-stijl: ledenlijst naast het kanaal, een antwoord na het typen, en kanalen wisselen", async ({ page, fouten }) => {
    void fouten;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/docs/componenten/chat");
    await wachtOpPagina(page);
    const chat = page.locator('[data-look="community"]').first();
    await chat.scrollIntoViewIfNeeded();
    await expect(chat.getByRole("complementary", { name: "Leden" })).toBeVisible();
    // Berichten zonder bel: geen achtergrondkleur, de naam staat boven de tekst.
    const eerste = chat.locator("[data-from]").first();
    await expect(eerste).toContainText("KobeVandaag om 19:02Welkom");
    expect(await eerste.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    await chat.getByRole("textbox", { name: "Bericht naar #algemeen" }).fill("Ik ook!");
    await chat.getByRole("button", { name: "Versturen" }).click();
    await expect(chat.getByRole("status", { name: "Typt…" })).toBeVisible();
    await expect(chat.getByRole("log")).toContainText("Nice!");
    await chat.getByRole("listitem", { name: "hulp, 2 ongelezen" }).click();
    await expect(chat.locator("header")).toContainText("hulp");
    await expect(chat.getByRole("listitem", { name: "hulp" })).toHaveAttribute("aria-current", "true");
  });

  test("Teamwerk-stijl: avatar en kop boven de bel van de ander", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/componenten/chat");
    await wachtOpPagina(page);
    const chat = page.locator('[data-look="workspace"]').first();
    await chat.scrollIntoViewIfNeeded();
    const eerste = chat.locator('[data-from="them"]').first();
    await expect(eerste).toContainText("EJEva Janssens09:02Goeiemorgen");
    const bel = (await eerste.boundingBox())!;
    const avatar = (await eerste.locator("> span").first().boundingBox())!;
    expect(avatar.x + avatar.width).toBeLessThanOrEqual(bel.x);
  });
});

test.describe("Sidebar zwevend met submenu's", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`een groep schuift vloeiend open en de vorige dicht (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/sidebar");
      await wachtOpPagina(page);
      const nav = page.locator(".docs-preview-stage").nth(3).getByRole("navigation", { name: "Hoofdmenu" });
      await nav.scrollIntoViewIfNeeded();
      const producten = nav.getByRole("button", { name: "Producten" });
      const planning = nav.getByRole("button", { name: "Planning" });
      await expect(producten).toHaveAttribute("aria-expanded", "true");
      await expect(nav.getByRole("button", { name: "Catalogus" })).toBeVisible();

      await planning.click();
      const paneel = page.locator(`[id="${await planning.getAttribute("aria-controls")}"]`);
      // Halverwege de animatie is het paneel nog niet op volle hoogte.
      await page.waitForTimeout(90);
      const tussen = (await paneel.boundingBox())!.height;
      await page.waitForTimeout(600);
      const eind = (await paneel.boundingBox())!.height;
      expect(tussen).toBeGreaterThan(0);
      expect(tussen).toBeLessThan(eind);

      // Accordion: Producten is dicht en zijn subitems zijn niet meer bereikbaar.
      await expect(producten).toHaveAttribute("aria-expanded", "false");
      await expect(nav.getByRole("button", { name: "Catalogus", includeHidden: true })).toBeHidden();
      await expect(nav.getByRole("button", { name: "Kalender" })).toBeVisible();
      // De onderste knop past nog in het paneel.
      await expect(page.locator(".docs-preview-stage").nth(3).getByRole("button", { name: "Instellingen" }).last()).toBeInViewport();
    });
  }
});

test.describe("PlanCheckout", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`betalen toont de gloed en daarna het ontvangstbewijs (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/plan-checkout");
      await wachtOpPagina(page);
      const kaart = page.locator(".docs-preview-stage [role=group][data-state]").first();
      await kaart.scrollIntoViewIfNeeded();
      await kaart.getByRole("button", { name: /Betalen/ }).click();
      await expect(kaart).toHaveAttribute("data-state", "busy");
      // De gloed wordt zichtbaar en de inhoud (behalve de knop) wordt wazig.
      const gloed = kaart.locator("span[aria-hidden]").first();
      await expect.poll(() => gloed.evaluate((e) => Number(getComputedStyle(e).opacity))).toBeGreaterThan(0.5);
      expect(await kaart.locator("ul").evaluate((e) => getComputedStyle(e).filter)).toContain("blur");
      await expect(kaart).toHaveAttribute("data-state", "done", { timeout: 5000 });
      await expect(kaart.getByRole("heading", { name: "Betaling gelukt" })).toBeVisible();
      await kaart.getByRole("button", { name: "Klaar" }).click();
      await expect(page.locator(".docs-preview-stage [role=group][data-state]").first().getByRole("button", { name: /Betalen/ })).toBeVisible();
    });
  }
});

test.describe("Sidebar-rail", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`doorklikpaneel schuift in en de rail toont tooltips (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/sidebar");
      await wachtOpPagina(page);
      const zijbalk = page.locator(".docs-preview-stage").nth(2).locator("aside");
      await zijbalk.scrollIntoViewIfNeeded();
      const breed = (await zijbalk.boundingBox())!.width;

      await zijbalk.getByRole("button", { name: /^Berichten/ }).click();
      await expect(zijbalk.getByRole("button", { name: "Terug" })).toBeFocused();
      await expect(zijbalk.getByRole("button", { name: /Clara/ })).toBeInViewport();
      // Het hoofdmenu is weg en niet meer bereikbaar.
      await expect(zijbalk.getByRole("button", { name: "Dashboard" })).toBeHidden();
      await zijbalk.getByRole("button", { name: "Terug" }).click();
      await expect(zijbalk.getByRole("button", { name: /^Berichten/ })).toBeFocused();

      await zijbalk.getByRole("button", { name: "Zijbalk inklappen" }).click();
      await expect.poll(async () => (await zijbalk.boundingBox())!.width).toBeLessThan(breed / 2);
      await zijbalk.getByRole("button", { name: /Activiteit/ }).hover();
      await expect(page.getByRole("tooltip", { name: "Activiteit" })).toBeVisible();
      // De schakelaar onderaan blijft binnen de ingeklapte rail (niet afgeknipt).
      // Niet "in beeld" meten: hoe ver de pagina gescrold is hangt af van het lettertype van de machine.
      const schakelaar = zijbalk.getByRole("switch", { name: "Nachtmodus" });
      await expect(schakelaar).toBeVisible();
      const rail = (await zijbalk.boundingBox())!;
      const knop = (await schakelaar.boundingBox())!;
      expect(knop.x).toBeGreaterThanOrEqual(rail.x - 1);
      expect(knop.x + knop.width).toBeLessThanOrEqual(rail.x + rail.width + 1);
      expect(knop.y + knop.height).toBeLessThanOrEqual(rail.y + rail.height + 1);
    });
  }
});

test.describe("Knoppen: schuiven, mandje, thema, volume", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`slepen bevestigt pas voorbij de drempel (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/slide-to-confirm");
      await wachtOpPagina(page);
      const stage = page.locator(".docs-preview-stage").first();
      await stage.scrollIntoViewIfNeeded();
      const knop = stage.getByRole("button", { name: /Schuif om €48/ });
      const vak = (await knop.boundingBox())!;
      const baan = (await stage.locator("[data-state]").first().boundingBox())!;
      // Halverwege loslaten: de knop veert terug.
      await page.mouse.move(vak.x + vak.width / 2, vak.y + vak.height / 2);
      await page.mouse.down();
      await page.mouse.move(vak.x + baan.width / 2, vak.y + vak.height / 2, { steps: 6 });
      await page.mouse.up();
      await expect(stage.locator("[data-state]").first()).toHaveAttribute("data-state", "idle");
      // Tot het einde: loslaten bevestigt.
      await page.mouse.move(vak.x + vak.width / 2, vak.y + vak.height / 2);
      await page.mouse.down();
      await page.mouse.move(vak.x + baan.width + 20, vak.y + vak.height / 2, { steps: 8 });
      await expect(stage.getByText("Loslaten om te bevestigen")).toBeVisible();
      await page.mouse.up();
      await expect(stage.getByText("Betaald · €48")).toBeVisible({ timeout: 4000 });
    });

    test(`mandje telt op en klapt dicht; themaschakelaar wisselt het thema (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/cart-stepper");
      await wachtOpPagina(page);
      const stage = page.locator(".docs-preview-stage").first();
      await stage.getByRole("button", { name: /In het mandje/ }).click();
      await stage.getByRole("button", { name: "Eén meer" }).click();
      await expect(stage.getByText(/48,00/)).toBeVisible();
      await expect(stage.getByRole("button", { name: "2 in je mandje" })).toBeVisible({ timeout: 4000 });

      await page.goto("/docs/componenten/theme-switch");
      await wachtOpPagina(page);
      const schakelaar = page.locator(".docs-preview-stage").first().getByRole("switch");
      const voor = await page.evaluate(() => document.documentElement.dataset.theme ?? "");
      await schakelaar.click();
      await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme ?? "")).not.toBe(voor);
    });
  }
});

test.describe("SignInCard", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`wisselt tussen aanmelden, account maken en wachtwoord vergeten (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/sign-in-card");
      await wachtOpPagina(page);
      const kaart = page.locator(".docs-preview-stage").first();
      await kaart.getByRole("tab", { name: "Account maken" }).click();
      await kaart.getByLabel("Volledige naam").fill("John Peeters");
      await expect(kaart.getByText("John Peeters", { exact: true })).toBeVisible();
      await kaart.getByRole("tab", { name: "Aanmelden" }).click();
      await kaart.getByRole("button", { name: "Wachtwoord vergeten?" }).click();
      await kaart.getByLabel("E-mailadres").fill("clara@studio.be");
      await kaart.getByRole("button", { name: "Stuur herstellink" }).click();
      await expect(kaart.getByRole("status")).toContainText("clara@studio.be", { timeout: 4000 });
      // Paneel en formulier staan naast elkaar op desktop.
      const paneel = (await kaart.locator("form").boundingBox())!;
      const geheel = (await kaart.locator("[data-mode]").boundingBox())!;
      expect(paneel.x).toBeGreaterThan(geheel.x + 100);
    });
  }
});

test.describe("SleepChart en ActivityRings", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`blokken staan in hun rij en de ringen tekenen zich (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/sleep-chart");
      await wachtOpPagina(page);
      const grafiek = page.locator(".docs-preview-stage").first().getByRole("img");
      await expect(grafiek).toHaveAttribute("aria-label", /geslapen, 23:04 tot 07:09/);
      // Elk blok heeft een zichtbare breedte en valt binnen zijn rij (layout, los van de groei-animatie).
      const blokken = grafiek.locator("[title]");
      expect(await blokken.count()).toBeGreaterThan(10);
      const maten = await blokken.evaluateAll((els) =>
        els.map((e) => {
          const el = e as HTMLElement;
          return { breed: el.offsetWidth, rechts: el.offsetLeft + el.offsetWidth, rij: (el.parentElement as HTMLElement).clientWidth };
        })
      );
      for (const m of maten) {
        expect(m.breed).toBeGreaterThan(2);
        expect(m.rechts).toBeLessThanOrEqual(m.rij + 1);
      }

      await page.goto("/docs/componenten/activity-rings");
      await wachtOpPagina(page);
      const balk = page.locator(".docs-preview-stage").first().locator("circle[stroke-dasharray]").first();
      await expect
        .poll(async () => balk.evaluate((c) => parseFloat(getComputedStyle(c).strokeDashoffset)), { timeout: 4000 })
        .toBeLessThan(await balk.evaluate((c) => parseFloat(c.getAttribute("stroke-dasharray")!) * 0.2));
    });
  }
});

test.describe("Voorbeeldschermen", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`agents filteren en pauzeren, studio-agenda wisselt van dag (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const agents = page.locator(".docs-preview-stage").first();
      await agents.getByRole("tab", { name: /^Faalt/ }).click();
      await expect(agents.getByText("Factuurlezer")).toBeVisible();
      await expect(agents.getByText("Supportcopiloot")).toHaveCount(0);
      await agents.getByRole("tab", { name: /^Alle/ }).click();
      await agents.getByRole("button", { name: "Pauzeren" }).first().click();
      await expect(agents.getByRole("tab", { name: "Gepauzeerd 2" })).toBeVisible();

      const studio = page.locator(".docs-preview-stage").nth(1);
      await studio.scrollIntoViewIfNeeded();
      await expect(studio.getByText("Teamretro van de week")).toBeVisible();
      await studio.getByRole("button", { name: /^vr/ }).click();
      await expect(studio.getByText("Sprintplanning")).toBeVisible();
      await expect(studio.getByText("Teamretro van de week")).toHaveCount(0);
    });
  }
});

test.describe("Knoppenset uit de video", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`ingedrukt houden, delen, zoeken en spraakbericht (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const set = page.locator(".docs-preview-stage").nth(2);
      await set.scrollIntoViewIfNeeded();

      // Ingedrukt houden: de pil heeft echte ronde hoeken en vult zich tot "Verwijderd".
      const houd = set.getByRole("button", { name: "Houd vast om te verwijderen" });
      expect(await houd.evaluate((e) => parseFloat(getComputedStyle(e.parentElement!).borderTopWidth))).toBe(0);
      // In rust geen rood randje: de vulling kleurt niet onder haar eigen rand.
      expect(await houd.evaluate((e) => getComputedStyle(e.firstElementChild!).backgroundClip)).toBe("padding-box");
      // hover() scrolt en wacht tot de knop stilstaat (de pagina scrolt vloeiend).
      await houd.hover();
      await page.mouse.down();
      await expect(set.getByRole("status").filter({ hasText: "Verwijderd" })).toHaveCount(1, { timeout: 3000 });
      await page.mouse.up();

      // Delen: de opties staan boven de knop.
      await set.getByRole("button", { name: "Delen" }).click();
      const knop = (await set.getByRole("button", { name: "Sluiten" }).boundingBox())!;
      const link = set.getByRole("button", { name: "Link" });
      await expect(link).toBeVisible();
      await expect.poll(async () => (await link.boundingBox())!.y).toBeLessThan(knop.y);
      await link.click();
      await expect(set.getByRole("button", { name: "Gedeeld via Link" })).toBeVisible();

      // Zoeken: de eerste letter gaat niet verloren.
      await set.getByRole("button", { name: "Zoeken" }).click();
      await page.keyboard.type("glas");
      await expect(set.getByRole("searchbox")).toHaveValue("glas");
      await expect(set.getByText("3 resultaten").first()).toBeVisible();

      // Spraakbericht: de timer loopt en versturen toont de duur.
      await set.getByRole("button", { name: "Spraakbericht opnemen" }).click();
      await expect(set.getByText("0:01").first()).toBeVisible({ timeout: 3000 });
      await set.getByRole("button", { name: "Stoppen en versturen" }).click();
      await expect(set.getByText(/Verzonden · 0:0\d/).first()).toBeVisible();
    });
  }
});

/** Elke zijbalk in de docs klapt in tot een compacte rail. */
test.describe("Zijbalken klappen in", () => {
  for (const pad of ["/docs/componenten/sidebar", "/docs/componenten/app-shell", "/docs/voorbeelden"]) {
    test(pad, async ({ page, fouten }) => {
      void fouten;
      await page.goto(pad);
      await wachtOpPagina(page);
      // Alleen uitgeklapte zijbalken op desktopbreedte; compact-kaders tonen de gsm-weergave.
      const aantal = await page
        .locator(".docs-preview-stage [data-mobile-mode]:not([data-compact]) > aside:not([data-collapsed])")
        .evaluateAll((lijst) => lijst.map((e, i) => e.setAttribute("data-e2e-zijbalk", String(i))).length);
      expect(aantal).toBeGreaterThan(0);
      for (let i = 0; i < aantal; i++) {
        const zijbalk = page.locator(`[data-e2e-zijbalk="${i}"]`);
        await zijbalk.evaluate((e) => e.scrollIntoView({ block: "center" }));
        await zijbalk.getByRole("button", { name: "Zijbalk inklappen" }).click();
        await expect.poll(async () => (await zijbalk.boundingBox())!.width).toBeLessThan(100);
        // Niets steekt uit de rail: alles wat nog zichtbaar is, past binnen de rand.
        // Wacht tot de labels uitgefaded zijn (overgang van de breedte en de doorzichtigheid).
        const uitsteek = () => zijbalk.evaluate((e) => {
          const rand = e.getBoundingClientRect();
          return [...e.querySelectorAll<HTMLElement>("*")].filter((x) => {
            const r = x.getBoundingClientRect();
            const stijl = getComputedStyle(x);
            if (!r.width || stijl.visibility === "hidden" || x.closest("[inert]") || x.closest("[style*='opacity: 0']")) return false;
            let o: HTMLElement | null = x;
            while (o && o !== e) { if (getComputedStyle(o).opacity === "0") return false; o = o.parentElement; }
            return r.right > rand.right + 16;
          }).length;
        });
        await expect.poll(uitsteek, { message: `zijbalk ${i}: iets steekt uit de ingeklapte rail` }).toBe(0);
        await zijbalk.getByRole("button", { name: "Zijbalk uitklappen" }).click();
      }
    });
  }
});

test.describe("Sidebar-stijlen", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`overlay, push en reveal op gsm, uitklappen bij hover (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/sidebar");
      await wachtOpPagina(page);
      for (const mode of ["overlay", "push", "reveal"]) {
        const shell = page.locator(`.docs-preview-stage [data-compact][data-mobile-mode="${mode}"]`);
        const zijbalk = shell.locator("aside");
        const pagina = shell.locator(":scope > div").filter({ has: page.locator("header") });
        await shell.evaluate((e) => e.scrollIntoView({ block: "center" }));
        await expect(zijbalk).toBeHidden();
        const kader = (await shell.boundingBox())!;
        const voor = (await pagina.boundingBox())!;
        const menu = shell.getByRole("button", { name: "Menu openen" });
        await menu.click();
        await expect(zijbalk).toBeVisible();
        // Het menu blijft binnen het kader en vult het niet helemaal.
        await expect.poll(async () => {
          const z = (await zijbalk.boundingBox())!;
          return z.x >= kader.x - 1 && z.x + z.width <= kader.x + kader.width + 1 && z.width < kader.width;
        }, { message: `${mode}: menu binnen het kader` }).toBe(true);
        if (mode === "push") {
          await expect.poll(async () => (await pagina.boundingBox())!.x - voor.x, { message: "push duwt de pagina" }).toBeGreaterThan(150);
        }
        if (mode === "reveal") {
          await expect.poll(async () => (await pagina.boundingBox())!.height, { message: "reveal laat de pagina krimpen" }).toBeLessThan(voor.height * 0.9);
        }
        if (mode === "overlay") {
          await expect.poll(async () => (await pagina.boundingBox())!.x).toBe(voor.x);
          await page.keyboard.press("Escape");
        } else {
          // Een tik op de weggeschoven pagina sluit het menu.
          await pagina.click({ position: { x: 12, y: 200 } });
        }
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await expect(zijbalk).toBeHidden();
        await expect.poll(async () => (await pagina.boundingBox())!.x, { message: `${mode}: pagina terug op zijn plaats` }).toBe(voor.x);
      }

      const stage = page.locator(".docs-preview-stage").filter({ hasText: "Beweeg met de muis" });
      const rail = stage.locator("aside");
      await rail.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await expect.poll(async () => (await rail.boundingBox())!.width).toBeLessThan(100);
      const kaart = stage.locator("main > div").last();
      const kaartVoor = (await kaart.boundingBox())!;
      await rail.hover();
      await expect.poll(async () => (await rail.boundingBox())!.width, { message: "rail klapt open bij hover" }).toBeGreaterThan(200);
      // De pagina ernaast verspringt niet.
      expect((await kaart.boundingBox())!.x).toBe(kaartVoor.x);
      await page.mouse.move(kaartVoor.x + kaartVoor.width - 5, kaartVoor.y + kaartVoor.height - 5);
      await expect.poll(async () => (await rail.boundingBox())!.width, { message: "rail klapt dicht bij weggaan" }).toBeLessThan(100);
    });
  }
});

test.describe("AuthSlider", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`het paneel schuift over de kaart en bedekt het andere formulier (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/auth-slider");
      await wachtOpPagina(page);
      const kaart = page.locator(".docs-preview-stage [data-mode]").first();
      await kaart.evaluate((e) => e.scrollIntoView({ block: "center" }));
      const titel = kaart.getByRole("heading", { name: "Nieuw hier?" });
      const vak = (await kaart.boundingBox())!;
      await expect.poll(async () => (await titel.boundingBox())!.x).toBeGreaterThan(vak.x + vak.width / 2);
      // Leeg versturen toont de controle per veld.
      await kaart.getByRole("button", { name: "Aanmelden" }).last().click();
      await expect(kaart.getByText("Dit veld is verplicht")).toHaveCount(2);

      await kaart.getByRole("button", { name: /Account maken/ }).first().click();
      await expect(kaart).toHaveAttribute("data-mode", "signup");
      const welkom = kaart.getByRole("heading", { name: "Welkom terug" });
      await expect.poll(async () => (await welkom.boundingBox())!.x + (await welkom.boundingBox())!.width).toBeLessThan(vak.x + vak.width / 2);
      const naam = kaart.getByRole("textbox", { name: "Volledige naam" });
      await expect(naam).toBeFocused();
      // Het nieuwe formulier ligt volledig vrij: het paneel overlapt het eerste veld niet.
      const vrij = () => kaart.evaluate((e) => {
        let p: HTMLElement | null = [...e.querySelectorAll("h3")].find((h) => h.textContent === "Welkom terug") ?? null;
        while (p && getComputedStyle(p).position !== "absolute") p = p.parentElement;
        const veld = [...e.querySelectorAll("input")].find((i) => i.getAttribute("name") === "naam")!;
        return veld.getBoundingClientRect().left - p!.getBoundingClientRect().right;
      });
      await expect.poll(vrij, { message: "het paneel bedekt het eerste veld niet" }).toBeGreaterThanOrEqual(-1);
      await page.keyboard.press("Shift+Tab");
      // Terug tabben slaat het bedekte (inerte) aanmeldformulier over.
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-side="signin"]')))).toBe(false);
    });
  }
});

test.describe("Reisonderdelen", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`DotMap tekent de route in en DatePriceStrip schuift mee (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/dot-map");
      await wachtOpPagina(page);
      const kaart = page.getByRole("img", { name: /Route van Brussel naar Mumbai/ });
      await kaart.scrollIntoViewIfNeeded();
      const route = kaart.locator("svg path").nth(1);
      // Na de animatie is de boog helemaal getekend en loopt hij van Brussel naar Mumbai.
      await expect.poll(() => route.evaluate((e) => parseFloat(getComputedStyle(e).strokeDashoffset))).toBe(0);
      const brussel = (await kaart.getByText("Brussel").boundingBox())!;
      const mumbai = (await kaart.getByText("Mumbai").boundingBox())!;
      expect(mumbai.x).toBeGreaterThan(brussel.x);
      expect(mumbai.y).toBeGreaterThan(brussel.y);
      const boog = (await route.boundingBox())!;
      expect(boog.width).toBeGreaterThan(80);

      await page.goto("/docs/componenten/date-price-strip");
      await wachtOpPagina(page);
      const strook = page.getByRole("radiogroup", { name: "Vertrekdatum" });
      await strook.scrollIntoViewIfNeeded();
      const pil = strook.locator(":scope > span").first();
      const dag = strook.getByRole("radio", { name: /do 17/ });
      await dag.click();
      await expect(dag).toHaveAttribute("aria-checked", "true");
      await expect.poll(async () => Math.abs((await pil.boundingBox())!.x - (await dag.boundingBox())!.x)).toBeLessThan(2);
      await page.keyboard.press("ArrowRight");
      const volgende = strook.getByRole("radio", { name: /vr 18/ });
      await expect(volgende).toBeFocused();
      await expect(volgende).toHaveAttribute("aria-checked", "true");
      await expect.poll(async () => Math.abs((await pil.boundingBox())!.x - (await volgende.boundingBox())!.x)).toBeLessThan(2);
    });
  }

  test("Reisdashboard: schermen, filters, boeken en kleurthema", async ({ page, fouten }) => {
    void fouten;
    await page.goto("/docs/voorbeelden");
    await wachtOpPagina(page);
    const app = page.locator(".docs-preview-stage").filter({ hasText: "Aviro" });
    await app.evaluate((e) => e.scrollIntoView({ block: "start" }));
    await expect(app.getByRole("region", { name: "Volgende vlucht" })).toBeVisible();
    await app.getByRole("button", { name: "Vluchten zoeken" }).click();
    const vluchten = app.getByRole("list", { name: "Vluchten" }).getByRole("listitem");
    await expect(vluchten).toHaveCount(6);
    await app.getByRole("button", { name: /Rechtstreeks/ }).click();
    await expect(vluchten).toHaveCount(3);
    await app.getByRole("button", { name: /^Boeken: Corvia/ }).click();
    await expect(app.getByRole("button", { name: /^Geboekt: Corvia/ })).toBeVisible();
    await app.getByRole("button", { name: "Filters wissen" }).click();
    await expect(vluchten).toHaveCount(6);

    await app.getByRole("button", { name: /^Instellingen/ }).click();
    await app.getByRole("radio", { name: "Oceaan" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-palette", "oceaan");
    await app.getByRole("radio", { name: "DafkeDD" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-palette", "dafkedd");
  });
});

test.describe("Micro-interacties", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel 1: druppeltabs, eiland, snelheidsschuif (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/liquid-tabs");
      await wachtOpPagina(page);
      const tabs = page.getByRole("tablist", { name: "Hoofdmenu" });
      await tabs.scrollIntoViewIfNeeded();
      const druppel = tabs.locator(":scope > span").first();
      const profiel = tabs.getByRole("tab", { name: "Profiel" });
      await profiel.click();
      // Halverwege is de druppel uitgerekt: breder dan één tab.
      await page.waitForTimeout(150);
      const tussen = (await druppel.boundingBox())!.width;
      expect(tussen).toBeGreaterThan((await profiel.boundingBox())!.width + 10);
      await expect.poll(async () => Math.abs((await druppel.boundingBox())!.x - (await profiel.boundingBox())!.x)).toBeLessThan(2);

      await page.goto("/docs/componenten/dynamic-island");
      await wachtOpPagina(page);
      const eiland = page.getByRole("button", { name: /Nu speelt Tides/ });
      await eiland.scrollIntoViewIfNeeded();
      const klein = (await eiland.boundingBox())!.height;
      await eiland.click();
      await expect.poll(async () => (await eiland.boundingBox())!.height).toBeGreaterThan(klein + 20);
      await page.getByRole("button", { name: "Volgend nummer" }).click();
      await expect(page.getByRole("button", { name: /Nu speelt Dusk/ })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect.poll(async () => (await page.getByRole("button", { name: /Nu speelt Dusk/ }).boundingBox())!.height).toBeLessThan(klein + 2);

      await page.goto("/docs/componenten/velocity-slider");
      await wachtOpPagina(page);
      const slider = page.getByRole("slider", { name: "Volume" });
      await slider.scrollIntoViewIfNeeded();
      const vak = (await slider.boundingBox())!;
      const wortel = slider.locator("xpath=ancestor::div[2]");
      await page.mouse.move(vak.x + vak.width * 0.2, vak.y + vak.height / 2);
      await page.mouse.down();
      let schuin = 0;
      for (let i = 1; i <= 8; i++) {
        await page.mouse.move(vak.x + vak.width * (0.2 + i * 0.08), vak.y + vak.height / 2);
        schuin = Math.max(schuin, Math.abs(parseFloat(await wortel.evaluate((e) => (e as HTMLElement).style.getPropertyValue("--lui-vs-tilt")))));
      }
      await page.mouse.up();
      expect(schuin).toBeGreaterThan(2);
      await expect.poll(() => wortel.evaluate((e) => (e as HTMLElement).style.getPropertyValue("--lui-vs-tilt"))).toBe("0deg");
    });

    test(`deel 2: trekken, sorteren, patroon en typballon (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/pull-to-refresh");
      await wachtOpPagina(page);
      const eerste = page.getByText("Nieuwe reactie op je ontwerp").first();
      await eerste.scrollIntoViewIfNeeded();
      const b = (await eerste.boundingBox())!;
      await page.mouse.move(b.x + 40, b.y + 10);
      await page.mouse.down();
      await page.mouse.move(b.x + 40, b.y + 80, { steps: 6 });
      await page.mouse.move(b.x + 40, b.y + 180, { steps: 6 });
      // De lijst zakt mee met de vinger.
      expect((await eerste.boundingBox())!.y).toBeGreaterThan(b.y + 40);
      await page.mouse.up();
      await expect(page.getByText("Nieuw bericht 1").first()).toBeVisible();

      await page.goto("/docs/componenten/sortable-list");
      await wachtOpPagina(page);
      const lijst = page.getByRole("list", { name: "Taken" }).first();
      await lijst.scrollIntoViewIfNeeded();
      const greep = lijst.getByRole("button", { name: "Ontwerp nakijken verplaatsen" });
      const g = (await greep.boundingBox())!;
      const rij = (await lijst.getByRole("listitem").nth(1).boundingBox())!.y - (await lijst.getByRole("listitem").first().boundingBox())!.y;
      await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
      await page.mouse.down();
      await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2 + rij * 2.2, { steps: 10 });
      await page.mouse.up();
      await expect(lijst.getByRole("listitem")).toHaveText(["Teksten vertalendi", "Release voorbereidenwo", "Ontwerp nakijkenma", "Klant terugbellendo", "Facturen versturenvr"]);
      // Met het toetsenbord terug naar boven.
      await lijst.getByRole("button", { name: "Ontwerp nakijken verplaatsen" }).focus();
      await page.keyboard.press("Space");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Space");
      await expect(lijst.getByRole("listitem").first()).toHaveText("Ontwerp nakijkenma");

      await page.goto("/docs/componenten/pattern-lock");
      await wachtOpPagina(page);
      const slot = page.getByRole("group", { name: "Ontgrendelpatroon" }).first();
      await slot.scrollIntoViewIfNeeded();
      const punt = async (n: number) => {
        const r = (await slot.getByRole("button", { name: `Punt ${n}` }).boundingBox())!;
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      };
      const veeg = async (punten: number[]) => {
        const start = await punt(punten[0]);
        await page.mouse.move(start.x, start.y);
        await page.mouse.down();
        for (const n of punten.slice(1)) {
          const q = await punt(n);
          await page.mouse.move(q.x, q.y, { steps: 6 });
        }
        await page.mouse.up();
      };
      await veeg([1, 2, 3, 6]);
      await expect(slot).toHaveAttribute("data-state", "error");
      await expect(slot).toHaveAttribute("data-state", "idle");
      await veeg([1, 4, 7, 8, 9]);
      await expect(slot).toHaveAttribute("data-state", "success");

      await page.goto("/docs/componenten/typing-bubble");
      await wachtOpPagina(page);
      await expect(page.getByRole("img", { name: "Aan het typen…" }).first()).toBeVisible();
      const antwoord = page.getByText(/Over 5 minuten/).first();
      await expect(antwoord).toBeVisible();
      // De ballon rekt uit tot het hele bericht erin past.
      await expect.poll(async () => {
        const ballon = antwoord.locator("xpath=..");
        return (await ballon.boundingBox())!.width - (await antwoord.boundingBox())!.width;
      }).toBeGreaterThanOrEqual(-1);
    });

    test(`deel 3: kantelkaart, vasthoudmenu, batterij en reeks (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/tilt-card");
      await wachtOpPagina(page);
      const naam = page.getByText("ProjectX", { exact: true }).first();
      await naam.scrollIntoViewIfNeeded();
      const kaart = naam.locator("xpath=../..");
      const k = (await kaart.boundingBox())!;
      await page.mouse.move(k.x + k.width - 5, k.y + k.height - 5, { steps: 4 });
      await expect.poll(() => kaart.evaluate((e) => getComputedStyle(e).transform)).not.toBe("none");
      await page.mouse.move(k.x + k.width + 200, k.y - 100, { steps: 4 });
      await expect.poll(() => kaart.evaluate((e) => (e as HTMLElement).style.getPropertyValue("--lui-tilt-y"))).toBe("0deg");

      await page.goto("/docs/componenten/long-press-menu");
      await wachtOpPagina(page);
      const tegel = page.getByRole("button", { name: "Vakantiefoto" }).first();
      await tegel.scrollIntoViewIfNeeded();
      const t = (await tegel.boundingBox())!;
      await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(150);
      await expect(page.getByRole("menu")).toHaveCount(0);
      await page.waitForTimeout(500);
      await page.mouse.up();
      await expect(page.getByRole("menu", { name: "Vakantiefoto" })).toBeVisible();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await expect(page.getByText("Bewerken", { exact: true })).toBeVisible();
      await expect(page.getByRole("menu")).toHaveCount(0);

      await page.goto("/docs/componenten/battery-charge");
      await wachtOpPagina(page);
      const bat = page.getByRole("img", { name: /^Batterij 15%/ }).first();
      await bat.scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: "Opladen" }).first().click();
      await expect(page.getByRole("img", { name: "Batterij 100%, aan het laden" }).first()).toHaveAttribute("data-level", "full");
      await expect(page.getByRole("img", { name: "Batterij 100%, aan het laden" }).first()).toContainText("100");

      await page.goto("/docs/componenten/streak-counter");
      await wachtOpPagina(page);
      await page.getByRole("button", { name: "Dag voltooid" }).first().click();
      await expect(page.getByRole("img", { name: "5 dagen op rij" }).first()).toBeVisible();
    });

    test(`voorbeeldpagina met alle 20 in een raster (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const titels = [
        "Accordeon", "Bel die rinkelt", "Vloeiende tabs", "Dynamisch eiland", "Snelheidsschuif", "Spraakbericht", "Reactie kiezen",
        "Meldingen stapelen", "Trekken om te verversen", "Slepen om te ordenen", "Ontgrendelpatroon", "Aftellen met ongedaan maken",
        "Schuif om te bevestigen", "Typballon", "Kantelkaart", "Vasthoudmenu", "Batterij laden", "Reeks met vlam", "Commandopalet",
        "Vegen om te verwijderen",
      ];
      for (const t of titels) await expect(page.getByText(t, { exact: true }).first()).toBeAttached();
      const eerste = page.getByText("Accordeon", { exact: true }).first();
      await eerste.scrollIntoViewIfNeeded();
      // Een raster: meerdere tegels naast elkaar op desktop.
      const y = (await eerste.boundingBox())!.y;
      const tweede = (await page.getByText("Bel die rinkelt", { exact: true }).first().boundingBox())!;
      expect(Math.abs(tweede.y - y)).toBeLessThan(2);
      // De bel in het raster werkt echt.
      await page.getByRole("button", { name: "Meldingen, 2 nieuw" }).first().click();
      await expect(page.getByRole("button", { name: "Meldingen, 3 nieuw" }).first()).toBeVisible();
    });
  }
});

test.describe("Video 9", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel A: hamburgers, wachtwoord, paginering en dialoog (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/menu-toggle");
      await wachtOpPagina(page);
      const pijl = page.getByRole("button", { name: "Menu (arrow)" }).first();
      await pijl.click();
      await expect(pijl).toHaveAttribute("aria-expanded", "true");

      await page.goto("/docs/componenten/password-strength");
      await wachtOpPagina(page);
      await page.getByLabel("Wachtwoord", { exact: true }).first().fill("Zomer2026!");
      await expect(page.getByRole("meter", { name: "Sterkte" }).first()).toHaveAttribute("aria-valuetext", "Sterk");

      await page.goto("/docs/componenten/pagination");
      await wachtOpPagina(page);
      const dots = page.getByRole("navigation", { name: "Paginering dots" });
      await dots.scrollIntoViewIfNeeded();
      await dots.getByRole("button", { name: "Pagina 5" }).click();
      await expect(dots.getByRole("button", { name: "Pagina 5" })).toHaveAttribute("aria-current", "page");
      const stappen = page.getByRole("navigation", { name: "Paginering steps" });
      await stappen.getByRole("button", { name: "Volgende pagina" }).click();
      await expect(stappen.getByRole("button", { name: "4" })).toHaveAttribute("aria-current", "page");

      await page.goto("/docs/componenten/dialog");
      await wachtOpPagina(page);
      await page.getByRole("button", { name: "7. Ontvouwen" }).click();
      const venster = page.getByRole("dialog", { name: "Ontvouwen" });
      await expect(venster).toHaveAttribute("data-animation", "unfold");
      await page.keyboard.press("Escape");
      await expect(venster).toHaveCount(0);
    });

    test(`deel B: toast laden, menubalk-stijlen en profielkaart (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/toast");
      await wachtOpPagina(page);
      await page.getByRole("button", { name: "Synchroniseren" }).click();
      await expect(page.getByText("Gegevens synchroniseren…")).toBeVisible();
      await expect(page.getByText("Alles is gesynchroniseerd")).toBeVisible();

      await page.goto("/docs/componenten/bottom-nav");
      await wachtOpPagina(page);
      const uitrek = page.getByRole("navigation", { name: "Menu expand" });
      await uitrek.scrollIntoViewIfNeeded();
      const profiel = uitrek.getByRole("button", { name: "Profiel" });
      const smal = (await profiel.boundingBox())!.width;
      await profiel.click();
      await expect(profiel).toHaveAttribute("aria-current", "page");
      await expect.poll(async () => (await profiel.boundingBox())!.width).toBeGreaterThan(smal + 20);

      await page.goto("/docs/componenten/profile-card");
      await wachtOpPagina(page);
      const kaart = page.getByRole("article", { name: "Joke Wouters" }).first();
      await kaart.getByRole("button", { name: "Volgen" }).click();
      await expect(kaart.getByRole("button", { name: "Volgend" })).toHaveAttribute("aria-pressed", "true");
      await kaart.getByRole("tab", { name: "Vaardigheden" }).click();
      await expect(kaart.getByRole("tabpanel")).toContainText("MLOps");
    });

    test(`deel C: stippenraster en verbruiksbalk (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/dot-matrix");
      await wachtOpPagina(page);
      const raster = page.getByRole("group", { name: /^Verkoop September/ }).getByRole("img");
      await raster.focus();
      await page.keyboard.press("ArrowRight");
      await expect(raster).toHaveAttribute("aria-label", /^Abonnementen, 1 september: €/);
      const vak = (await raster.boundingBox())!;
      await page.mouse.move(vak.x + 3, vak.y + 3);
      await expect(page.getByRole("group", { name: /^Verkoop September/ })).toContainText("Abonnementen, 1 september");

      await page.goto("/docs/componenten/category-bar");
      await wachtOpPagina(page);
      const stuk = page.getByRole("img", { name: /^Niet cachebaar/ });
      await stuk.scrollIntoViewIfNeeded();
      await stuk.hover();
      await expect(stuk).toContainText("Dynamische inhoud");
    });
    test(`deel D: slepen in Tree, delen, reacties en prijzen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/tree");
      await wachtOpPagina(page);
      const boom = page.getByRole("tree", { name: "Projectbestanden" });
      await boom.scrollIntoViewIfNeeded();
      const publicMap = boom.getByRole("treeitem", { name: /^public/ });
      await boom.getByText("main.tsx", { exact: true }).dragTo(publicMap.locator("[data-tree-value]").first());
      await expect(publicMap.getByRole("treeitem", { name: /main\.tsx/ })).toBeVisible();
      // Met het toetsenbord: knippen en plakken.
      await boom.locator('[data-tree-value="package"]').focus();
      await page.keyboard.press("Control+x");
      await boom.locator('[data-tree-value="public"]').focus();
      await page.keyboard.press("Control+v");
      await expect(publicMap.getByRole("treeitem", { name: /package\.json/ })).toBeVisible();

      await page.goto("/docs/componenten/share-panel");
      await wachtOpPagina(page);
      const zoek = page.getByRole("combobox", { name: "Naam of e-mailadres" }).first();
      await zoek.fill("lotte");
      await zoek.press("Enter");
      await expect(page.getByRole("combobox", { name: "Rol van Lotte Claes" }).first()).toBeVisible();

      await page.goto("/docs/componenten/comment-thread");
      await wachtOpPagina(page);
      const vak = page.getByLabel("Schrijf een reactie…").first();
      await vak.fill("Top, ik doe mee!");
      await vak.press("Control+Enter");
      await expect(page.getByRole("region", { name: "Reacties" }).first().locator("li").first()).toContainText("Top, ik doe mee!");

      await page.goto("/docs/componenten/pricing-card");
      await wachtOpPagina(page);
      await expect(page.getByRole("article", { name: "Zakelijk" }).first()).toHaveAttribute("data-featured", "");
    });
    test(`voorbeelden: team en AI-assistent (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);

      const lijst = page.getByRole("region", { name: "Ontwikkelaars" });
      await lijst.scrollIntoViewIfNeeded();
      await expect(lijst).toContainText("9 van 9");
      await lijst.getByRole("button", { name: /^Backend/ }).click();
      await expect(lijst).toContainText("2 van 9");
      await lijst.getByRole("tab", { name: "Tabel" }).click();
      await expect(lijst.getByRole("row")).toHaveCount(3);
      await lijst.getByRole("combobox", { name: "Zoek ontwikkelaars" }).fill("kafka");
      await expect(lijst).toContainText("1 van 9");
      // Het tweede paneel klapt in en weer uit.
      const knop = page.getByRole("button", { name: "Paneel verbergen" });
      await knop.click();
      await expect(page.getByRole("navigation", { name: "Teams" })).toHaveCount(0);
      await page.getByRole("button", { name: "Paneel tonen" }).click();
      await page.getByRole("navigation", { name: "Teams" }).getByRole("button", { name: /Mobiel/ }).click();
      await expect(page.getByRole("navigation", { name: "Teams" }).getByRole("button", { name: /Mobiel/ })).toHaveAttribute("aria-current", "page");

      const chat = page.getByRole("region", { name: "Assistent" });
      await chat.scrollIntoViewIfNeeded();
      await chat.getByRole("button", { name: "Welke facturen staan nog open?" }).click();
      await chat.getByRole("textbox").first().press("Enter");
      await expect(chat.getByRole("log")).toContainText("Welke facturen staan nog open?");
      await expect(chat.getByRole("log")).toContainText("zoek_facturen", { timeout: 5000 });
      await expect(chat.getByRole("log")).toContainText("vriendelijke herinnering", { timeout: 8000 });
    });
  }
});

test.describe("Video 10", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel A: knoppen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/fx-button");
      await wachtOpPagina(page);
      const vullen = page.getByRole("button", { name: "Meer weten" });
      await vullen.scrollIntoViewIfNeeded();
      const kleurVoor = await vullen.evaluate((el) => getComputedStyle(el).color);
      await vullen.hover();
      await expect.poll(() => vullen.evaluate((el) => getComputedStyle(el).color)).not.toBe(kleurVoor);
      const rimpel = page.getByRole("button", { name: "Afspelen" });
      await rimpel.click();
      await expect(rimpel.locator("span[aria-hidden='true'][style*='width']")).toHaveCount(1);
      await expect(rimpel.locator("span[aria-hidden='true'][style*='width']")).toHaveCount(0, { timeout: 2000 });

      await page.goto("/docs/componenten/evasive-button");
      await wachtOpPagina(page);
      const knop = page.getByRole("button", { name: "Aanmelden" });
      await knop.scrollIntoViewIfNeeded();
      const voor = (await knop.boundingBox())!;
      await page.mouse.move(voor.x - 40, voor.y + voor.height / 2);
      await page.mouse.move(voor.x + 10, voor.y + voor.height / 2, { steps: 6 });
      await expect.poll(async () => Math.abs((await knop.boundingBox())!.x - voor.x)).toBeGreaterThan(10);
      await page.getByLabel("E-mailadres").fill("sam@dafke.be");
      await page.getByLabel("Wachtwoord").fill("geheim123");
      await expect(knop).not.toHaveAttribute("aria-disabled", "true");
      await knop.click();
      await expect(page.getByText("Je bent binnen!")).toBeVisible();

      await page.goto("/docs/componenten/progress-button");
      await wachtOpPagina(page);
      const upload = page.getByRole("button", { name: "Uploaden" }).first();
      await upload.scrollIntoViewIfNeeded();
      await upload.click();
      await expect(page.getByRole("button", { name: "Bezig met uploaden" })).toHaveAttribute("aria-busy", "true");
      await expect(page.getByRole("button", { name: "Geüpload" }).first()).toBeVisible({ timeout: 5000 });
    });

    test(`deel B: navigatie en menu's (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/sidebar");
      await wachtOpPagina(page);
      const kosten = page.getByRole("button", { name: "Kosten" });
      await kosten.scrollIntoViewIfNeeded();
      await kosten.click();
      const paneel = page.getByRole("group", { name: "Kosten" });
      await expect(paneel).toBeVisible();
      expect((await paneel.boundingBox())!.x).toBeGreaterThan((await kosten.boundingBox())!.x + 20);
      await page.keyboard.press("Escape");
      await expect(paneel).toHaveCount(0);

      await page.goto("/docs/componenten/push-menu");
      await wachtOpPagina(page);
      const open = page.getByRole("button", { name: "Menu openen" });
      await open.scrollIntoViewIfNeeded();
      await open.click();
      const menu = page.getByRole("navigation", { name: "Hoofdmenu" });
      await expect(menu).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();

      await page.goto("/docs/componenten/fold-menu");
      await wachtOpPagina(page);
      const fold = page.getByRole("button", { name: "Categorieën" });
      await fold.scrollIntoViewIfNeeded();
      await fold.click();
      await expect(fold).toHaveAttribute("aria-expanded", "true");
      const lijst = page.locator(`[id="${await fold.getAttribute("aria-controls")}"]`);
      // Wacht tot de rijen uitgevouwen zijn.
      await expect.poll(() => lijst.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length)).toBe(0);
      const rij = lijst.getByRole("button", { name: /Motion/ });
      await rij.click();
      await expect(rij).toHaveAttribute("aria-current", "true");

      await page.goto("/docs/componenten/morph-panel");
      await wachtOpPagina(page);
      const nieuw = page.getByRole("button", { name: "Nieuw" });
      await nieuw.scrollIntoViewIfNeeded();
      await nieuw.click();
      await expect(page.getByRole("dialog", { name: "Maken" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Nieuw" })).toBeFocused();
    });

    test(`deel C: stappen, saldo, drop en lamp (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/stepper");
      await wachtOpPagina(page);
      const ring = page.getByRole("group", { name: "Voortgang ring" });
      await ring.scrollIntoViewIfNeeded();
      await expect(ring).toContainText("Adres");
      await page.locator(".docs-preview-stage").filter({ has: ring }).getByRole("button", { name: "Volgende" }).click();
      await expect(ring).toContainText("Betalen");
      const bus = page.getByRole("group", { name: "Voortgang bestellijn" });
      await expect(bus).toHaveAttribute("style", /--lui-stepper-p: 66/);

      await page.goto("/docs/componenten/balance-card");
      await wachtOpPagina(page);
      const kaart = page.getByLabel("Saldokaart");
      await kaart.scrollIntoViewIfNeeded();
      await expect(kaart).toHaveAttribute("data-tone", "low");
      const hoogte = () => kaart.locator("[aria-hidden='true']").first().evaluate((el) => el.getBoundingClientRect().height);
      const voor = await hoogte();
      await page.getByRole("button", { name: /Loon ontvangen/ }).click();
      await expect(kaart).toHaveAttribute("data-tone", "high");
      await expect.poll(hoogte).toBeGreaterThan(voor + 50);

      await page.goto("/docs/componenten/pull-cord");
      await wachtOpPagina(page);
      const koord = page.getByRole("switch", { name: "Licht" });
      await koord.scrollIntoViewIfNeeded();
      const b = (await koord.boundingBox())!;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height - 4);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height + 80, { steps: 8 });
      await page.mouse.up();
      await expect(koord).toHaveAttribute("aria-checked", "true");
      await expect(page.getByRole("button", { name: "Account maken" })).toBeVisible();

      await page.goto("/docs/componenten/drop-countdown");
      await wachtOpPagina(page);
      const melden = page.getByRole("button", { name: /Laat me iets weten/ });
      await melden.scrollIntoViewIfNeeded();
      await melden.click();
      await expect(page.getByRole("button", { name: /We laten het je weten/ })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("button", { name: /Shop de drop/ })).toBeVisible({ timeout: 15000 });
    });

    test(`deel D: scrollstijlen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/in-view");
      await wachtOpPagina(page);
      const masker = page.getByLabel("8 Maskeronthulling");
      await masker.scrollIntoViewIfNeeded();
      await masker.evaluate((el) => (el.scrollTop = 160));
      await expect(masker.locator("[data-visible]").first()).toBeVisible();
      const kop = page.getByLabel("5 Krimpende kop");
      await kop.evaluate((el) => (el.scrollTop = 120));
      await expect(kop.getByRole("banner")).toHaveAttribute("data-shrunk", "");

      await page.goto("/docs/componenten/stack-cards");
      await wachtOpPagina(page);
      const paneel = page.getByLabel("Functies");
      await paneel.scrollIntoViewIfNeeded();
      await paneel.evaluate((el) => (el.scrollTop = 420));
      await expect(paneel.locator("[data-covered]").first()).toBeAttached();

      await page.goto("/docs/componenten/scroll-snap");
      await wachtOpPagina(page);
      const stap3 = page.getByRole("button", { name: "Stap 3" });
      await stap3.scrollIntoViewIfNeeded();
      await stap3.click();
      await expect(stap3).toHaveAttribute("aria-current", "true");
      await expect(page.getByText("Stap 3 van 4")).toBeVisible();
    });

    test(`deel E: aanmelden met flip en sferen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/auth-flip");
      await wachtOpPagina(page);
      const keuze = page.getByRole("group", { name: "Aanmelden of registreren" });
      await keuze.scrollIntoViewIfNeeded();
      await keuze.getByRole("button", { name: "Account maken" }).click();
      await expect(keuze.getByRole("button", { name: "Account maken" })).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByLabel("Volledige naam")).toBeVisible();
      await page.getByRole("button", { name: "Meld je aan" }).click();
      await expect(page.getByLabel("E-mailadres").first()).toBeFocused();
      await expect(keuze.getByRole("button", { name: "Aanmelden" })).toHaveAttribute("aria-pressed", "true");

      await page.goto("/docs/componenten/auth-mood");
      await wachtOpPagina(page);
      const registreer = page.getByRole("button", { name: "Registreer" });
      await registreer.scrollIntoViewIfNeeded();
      await registreer.click();
      await expect(page.getByRole("button", { name: "Account maken" })).toBeVisible();
      await expect(page.getByLabel("Naam", { exact: true })).toBeFocused();
    });
  }
});

test.describe("Video 11", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel A: knoppen en pinklavier (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });

      await page.goto("/docs/componenten/fx-button");
      await wachtOpPagina(page);
      const vloeistof = page.getByRole("button", { name: "Uploaden" });
      await vloeistof.scrollIntoViewIfNeeded();
      const kleur = await vloeistof.evaluate((el) => getComputedStyle(el).color);
      await vloeistof.hover();
      await expect.poll(() => vloeistof.evaluate((el) => getComputedStyle(el).color)).not.toBe(kleur);

      await page.goto("/docs/componenten/pin-pad");
      await wachtOpPagina(page);
      const pad = page.getByRole("group", { name: "Geef je pincode" });
      await pad.scrollIntoViewIfNeeded();
      for (const c of "1111") await pad.getByRole("button", { name: c, exact: true }).click();
      await expect(pad).toHaveAttribute("data-state", "error");
      await expect(pad).toHaveAttribute("data-state", "idle");
      await pad.getByRole("button", { name: "2", exact: true }).focus();
      await page.keyboard.type("2580".slice(0));
      await expect(pad).toHaveAttribute("data-state", "success");
    });

    test(`deel B: dialoog van onderaan en uit de knop, meldingsstijlen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/dialog");
      await wachtOpPagina(page);

      await page.getByRole("button", { name: "9. Bottom sheet" }).click();
      const sheet = page.getByRole("dialog", { name: "Bottom sheet" });
      await expect(sheet).toBeVisible();
      const hoogte = page.viewportSize()!.height;
      await expect.poll(async () => { const vak = (await sheet.boundingBox())!; return Math.abs(vak.y + vak.height - hoogte); }).toBeLessThan(4);
      await page.keyboard.press("Escape");
      await expect(sheet).toBeHidden();

      await page.getByRole("button", { name: "10. Zoom vanaf de knop" }).click();
      const zoom = page.getByRole("dialog", { name: "Zoom vanaf de knop" });
      await expect(zoom).toBeVisible();
      expect(await zoom.evaluate((el) => el.style.transformOrigin)).not.toBe("");
      await page.keyboard.press("Escape");
      await expect(zoom).toBeHidden();

      await page.goto("/docs/componenten/toast");
      await wachtOpPagina(page);
      const knop = page.getByRole("button", { name: "6. Inline melding" });
      await knop.scrollIntoViewIfNeeded();
      await knop.click();
      await expect(page.getByText("Je opslag is bijna vol")).toBeVisible();
      await page.getByRole("button", { name: "7. Badge" }).click();
      await expect(page.getByText("Nieuw", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "2. Gestapeld" }).click();
      await expect(page.getByText("Nieuw bericht van Sara")).toBeVisible();
    });

    test(`deel C: maatzoeker, kaart-pin en prullenbak (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/size-finder");
      await wachtOpPagina(page);
      const lengte = page.getByRole("slider", { name: "Lengte" }).first();
      await lengte.scrollIntoViewIfNeeded();
      await lengte.fill("188");
      await expect(page.getByRole("img", { name: "Jouw maat: XL" }).first()).toBeVisible();
      await page.getByRole("radio", { name: "Breed" }).first().click();
      await expect(page.getByRole("button", { name: "Bekijk in XXL" }).first()).toBeVisible();

      await page.goto("/docs/componenten/map-pin");
      await wachtOpPagina(page);
      const kaart = page.getByRole("application").first();
      await kaart.scrollIntoViewIfNeeded();
      await kaart.click({ position: { x: 40, y: 40 } });
      await expect(page.getByText(/^Pin op \d+% × \d+%/).first()).not.toHaveText("Pin op 52% × 58%. Klik ergens op de kaart.");

      await page.goto("/docs/componenten/bin-list");
      await wachtOpPagina(page);
      const knop = page.getByRole("button", { name: "Notities.txt verwijderen" }).first();
      await knop.scrollIntoViewIfNeeded();
      await knop.click();
      await expect(page.getByText("Notities.txt").first()).toBeHidden();
      await expect(page.getByText("1 in de prullenbak").first()).toBeAttached();
    });

    test(`deel D: taakbord, de ring loopt mee (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const kaart = page.locator("article").filter({ hasText: "FAQ-pagina schrijven" });
      await kaart.scrollIntoViewIfNeeded();
      await expect(page.getByLabel("43% klaar")).toBeVisible();
      await kaart.focus();
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("ArrowRight");
      await expect(page.getByLabel("57% klaar")).toBeVisible();
      await expect(kaart).toBeFocused();

      const veld = page.getByRole("textbox", { name: "Nieuwe taak" });
      await veld.fill("Teksten nalezen");
      await veld.press("Enter");
      await expect(page.locator("article").filter({ hasText: "Teksten nalezen" })).toBeVisible();
      await expect(page.getByLabel("50% klaar")).toBeVisible();
    });
  }
});

test.describe("Video 12", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel A: kaartenstapel en waaier (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/swipe-deck");
      await wachtOpPagina(page);
      const stapel = page.getByRole("region", { name: "Kaartenstapel" }).first();
      await stapel.scrollIntoViewIfNeeded();
      await expect(stapel.getByText("01 / 04")).toBeVisible();
      const kaart = stapel.getByText("Velo-fauteuil", { exact: true });
      const vak = (await kaart.boundingBox())!;
      await page.mouse.move(vak.x + vak.width / 2, vak.y - 120);
      await page.mouse.down();
      await page.mouse.move(vak.x + vak.width / 2 - 60, vak.y - 120, { steps: 4 });
      await page.mouse.move(vak.x + vak.width / 2 - 220, vak.y - 120, { steps: 6 });
      await page.mouse.up();
      await expect(stapel.getByText("02 / 04")).toBeVisible();
      await stapel.getByRole("button", { name: "Vorige kaart" }).click();
      await expect(stapel.getByText("01 / 04")).toBeVisible();

      await page.goto("/docs/componenten/fan-carousel");
      await wachtOpPagina(page);
      const waaier = page.getByRole("region", { name: "Kaartenwaaier" }).first();
      await waaier.scrollIntoViewIfNeeded();
      await expect(waaier.getByText("03 / 05")).toBeVisible();
      const jordan = waaier.getByRole("button", { name: "Toon Jordan Lee", includeHidden: true });
      const jv = (await jordan.boundingBox())!;
      await jordan.click({ force: true, position: { x: jv.width - 24, y: jv.height / 2 } });
      await expect(waaier.getByText("04 / 05")).toBeVisible();
      await waaier.getByRole("tab", { name: "Ari Chen" }).click();
      await expect(waaier.getByRole("tab", { name: "Ari Chen" })).toHaveAttribute("aria-selected", "true");
    });

    test(`deel B: inbox met ster, pin en ontvangers (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const ster = page.getByRole("button", { name: "Ster deze thread, 23" });
      await ster.scrollIntoViewIfNeeded();
      await ster.click();
      await expect(page.getByRole("button", { name: "Ster deze thread, 24" })).toHaveAttribute("aria-pressed", "true");

      await page.getByRole("button", { name: "Noah Reed vastpinnen" }).click();
      const lijst = page.getByRole("list", { name: "Gesprekken" });
      await expect(lijst.getByRole("listitem").first()).toContainText("Noah Reed");

      await page.getByRole("button", { name: "Toon alle 5 ontvangers" }).click();
      await expect(page.getByText("Zoë", { exact: true })).toBeVisible();

      await page.getByRole("button", { name: "Rapport.pdf naar de map verplaatsen" }).click();
      await expect(page.getByText("4 bestanden")).toBeVisible();
    });
  }
});

test.describe("Video 13", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`deel A: kaart omdraaien, raster/lijst en loaders (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/card-flip");
      await wachtOpPagina(page);
      const kaart = page.getByRole("button", { name: "Kaart omdraaien" }).first();
      await kaart.scrollIntoViewIfNeeded();
      await kaart.click();
      await expect(kaart).toHaveAttribute("aria-pressed", "true");
      await expect(kaart.getByText("Zes: DafkeDD, Neutraal, Oceaan, Roos, Bos en Terra.")).toBeVisible();

      await page.goto("/docs/componenten/view-toggle");
      await wachtOpPagina(page);
      const knop = page.getByRole("button", { name: "Toon als lijst" }).first();
      await knop.scrollIntoViewIfNeeded();
      await knop.click();
      await expect(page.getByRole("button", { name: "Toon als raster" }).first()).toHaveAttribute("data-view", "list");

      await page.goto("/docs/componenten/tiny-loader");
      await wachtOpPagina(page);
      await expect(page.locator(".docs-preview-stage [data-v]").first()).toBeVisible();
      expect(await page.locator(".docs-preview-stage").first().locator("[data-v]").count()).toBe(37);
    });

    test(`deel B: wachtwoorden en uploadfiguurtje (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/password-gate");
      await wachtOpPagina(page);
      const veld = page.getByLabel("Wachtwoord", { exact: true }).first();
      await veld.scrollIntoViewIfNeeded();
      await veld.fill("welkom123");
      await page.getByRole("button", { name: "Account maken" }).first().click();
      await expect(veld).toHaveValue("");
      await expect(page.locator(".docs-preview-stage").getByText(/Eruit gegooid/).first()).toBeVisible();
      await veld.fill("paars fiets onder brug");
      await page.getByRole("button", { name: "Account maken" }).first().click();
      await expect(page.getByRole("button", { name: "Account gemaakt ✓" }).first()).toBeVisible();

      await page.goto("/docs/componenten/password-morph");
      await wachtOpPagina(page);
      const pw = page.getByLabel("Wachtwoord", { exact: true }).first();
      await pw.scrollIntoViewIfNeeded();
      await pw.fill("geheim");
      await page.getByRole("button", { name: "Doorgaan" }).first().click();
      const code = page.getByLabel("Verificatiecode").first();
      await expect(code).toBeFocused();
      await page.keyboard.type("123456");
      await expect(page.locator(".docs-preview-stage").getByText("Geverifieerd").first()).toBeVisible();

      await page.goto("/docs/componenten/upload-buddy");
      await wachtOpPagina(page);
      const kies = page.locator('.docs-preview-stage input[type="file"]').first();
      await kies.setInputFiles({ name: "Sample.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1200) });
      await expect(page.getByRole("progressbar").first()).toBeVisible();
      await expect(page.locator(".docs-preview-stage").getByText("Upload voltooid").first()).toBeVisible({ timeout: 8000 });

      await page.goto("/docs/componenten/jelly-slider");
      await wachtOpPagina(page);
      const schuif = page.getByRole("slider", { name: "Helderheid" }).first();
      await schuif.focus();
      await page.keyboard.press("End");
      await expect(schuif).toHaveAttribute("aria-valuetext", "100%");
    });

    test(`deel C: verlof slepen, renderring en afrekenen (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/leave-planner");
      await wachtOpPagina(page);
      const stage = page.locator(".docs-preview-stage").first();
      const van = stage.getByRole("button", { name: /^donderdag 24 september/ });
      await van.scrollIntoViewIfNeeded();
      await van.hover();
      await page.mouse.down();
      await stage.getByRole("button", { name: /^donderdag 1 oktober/ }).hover();
      await stage.getByRole("button", { name: /^zaterdag 3 oktober/ }).hover();
      await page.mouse.up();
      await expect(stage.getByText("10 dagen weg", { exact: true })).toBeVisible();
      await expect(stage.getByText(/voor 4 verlofdagen/)).toBeVisible();
      await stage.getByRole("button", { name: "Boeken" }).click();
      await expect(stage.getByRole("button", { name: /Geboekt/ })).toBeVisible();

      await page.goto("/docs/componenten/render-ring");
      await wachtOpPagina(page);
      const kaart = page.locator(".docs-preview-stage").first();
      await kaart.scrollIntoViewIfNeeded();
      await expect(kaart.getByRole("button", { name: /Film afspelen/ })).toBeVisible({ timeout: 15000 });

      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const form = page.getByRole("form", { name: "Betalen met kaart" });
      await form.scrollIntoViewIfNeeded();
      await form.getByLabel("Kaartnummer").fill("5555555555554444");
      await expect(form.getByLabel("Kaartnummer")).toHaveValue("5555 5555 5555 4444");
      await form.getByLabel("Naam op kaart").fill("Zoya Rahman");
      await form.getByLabel("Vervaldatum").fill("1129");
      await form.getByLabel("CVC").fill("456");
      await expect(page.locator("[data-flipped]").first()).toBeVisible();
      await form.getByRole("button", { name: /Betaal/ }).click();
      await expect(page.getByText("€ 198,00 betaald")).toBeVisible({ timeout: 8000 });
    });

    test(`deel D: planning slepen, werklast en deals (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/gantt-chart");
      await wachtOpPagina(page);
      const stage = page.locator(".docs-preview-stage").first();
      const logo = stage.getByRole("button", { name: /^Logo uitwerken,/ });
      await logo.scrollIntoViewIfNeeded();
      const huis = stage.getByRole("button", { name: /^Huisstijl,/ });
      const voor = (await huis.boundingBox())!.x;
      const vak = (await logo.boundingBox())!;
      await page.mouse.move(vak.x + 20, vak.y + vak.height / 2);
      await page.mouse.down();
      await page.mouse.move(vak.x + 60, vak.y + vak.height / 2, { steps: 4 });
      await page.mouse.move(vak.x + 20 + 36 * 3, vak.y + vak.height / 2, { steps: 4 });
      await page.mouse.up();
      await expect.poll(async () => (await huis.boundingBox())!.x).toBeGreaterThan(voor + 36 * 2);

      await page.goto("/docs/componenten/task-stack");
      await wachtOpPagina(page);
      await expect(page.locator(".docs-preview-stage").getByText("Storefront staat online")).toBeVisible({ timeout: 15000 });

      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const tabs = page.getByRole("tablist", { name: "Weergave" }).last();
      await tabs.scrollIntoViewIfNeeded();
      await tabs.getByRole("tab", { name: "Team" }).click();
      await page.getByRole("button", { name: /Jonas Berg, wo 6/ }).click();
      await expect(page.getByText("overboekt", { exact: true })).toBeVisible();
      await tabs.getByRole("tab", { name: "Instellingen" }).click();
      await page.getByRole("radio", { name: "Lila" }).click();
      await expect(page.getByRole("radio", { name: "Lila" })).toHaveAttribute("aria-checked", "true");
    });

    test(`deel E: eten bestellen en inbox-labels (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const login = page.getByRole("form", { name: "Inloggen" });
      await login.scrollIntoViewIfNeeded();
      await login.getByRole("button", { name: "Inloggen" }).click();
      await expect(page.getByText("Wat eet je vandaag, Alex?")).toBeVisible({ timeout: 5000 });
      await page.getByRole("button", { name: /Margherita/ }).click();
      await page.getByRole("tab", { name: "Groot +€ 3" }).click();
      await page.getByRole("button", { name: /In het mandje · € 15,50/ }).click();
      const mandje = page.getByRole("list", { name: "Mandje" });
      await expect(mandje.getByText("Margherita")).toBeVisible();
      await page.getByRole("button", { name: "Eén Cheeseburger minder" }).click();
      await expect(mandje.getByText("Cheeseburger")).toHaveCount(0);
      await page.getByRole("button", { name: /Bestellen/ }).click();
      await expect(page.getByText("Smakelijk!")).toBeVisible({ timeout: 8000 });

      const labels = page.getByRole("tablist", { name: "Label" });
      await labels.scrollIntoViewIfNeeded();
      await labels.getByRole("tab", { name: "Ideeën" }).click();
      await expect(page.getByText("Offerte Q3 · Ideeën")).toBeVisible();
    });

    test(`deel A: voorbeeld UI in beweging (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/voorbeelden");
      await wachtOpPagina(page);
      const play = page.getByRole("button", { name: "Afspelen", exact: true }).last();
      await play.scrollIntoViewIfNeeded();
      await play.click();
      await expect(page.getByRole("button", { name: "Pauzeren", exact: true }).last()).toBeVisible();
      const veld = page.getByLabel("Naam", { exact: true }).last();
      await veld.fill("Dafke");
      await expect(veld).toHaveValue("Dafke");
    });
  }
});

test.describe("TabDock", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`de aanduiding schuift naar het gekozen item (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/tab-dock");
      await wachtOpPagina(page);
      const balk = page.getByRole("navigation", { name: "Menu pill" });
      await balk.scrollIntoViewIfNeeded();
      const indicator = balk.locator("[aria-hidden='true']").first();
      const voor = (await indicator.boundingBox())!.x;
      await balk.getByRole("button", { name: /Profiel/ }).click();
      await expect(balk.getByRole("button", { name: /Profiel/ })).toHaveAttribute("aria-current", "page");
      await expect.poll(async () => (await indicator.boundingBox())!.x).toBeGreaterThan(voor + 100);
      // De opgetilde middenknop steekt boven de balk uit.
      const midden = page.getByRole("navigation", { name: "Menu plain" });
      const knop = (await midden.getByRole("button", { name: "Maken" }).boundingBox())!;
      expect(knop.y).toBeLessThan((await midden.boundingBox())!.y);
    });
  }
});

test.describe("SpeedDial radiaal", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`de acties staan in een cirkel rond de knop (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/fab");
      await wachtOpPagina(page);
      const stage = page.locator(".docs-preview-stage").nth(1);
      await stage.scrollIntoViewIfNeeded();
      const knop = stage.getByRole("button", { name: "Iets toevoegen" });
      await knop.click();
      const midden = (await knop.boundingBox())!;
      const mx = midden.x + midden.width / 2, my = midden.y + midden.height / 2;
      const items = stage.getByRole("menuitem");
      await expect(items).toHaveCount(6);
      await page.waitForTimeout(500);
      for (let i = 0; i < 6; i++) {
        const vak = (await items.nth(i).boundingBox())!;
        const afstand = Math.hypot(vak.x + vak.width / 2 - mx, vak.y + vak.height / 2 - my);
        expect(Math.round(afstand)).toBeGreaterThan(80);
        expect(Math.round(afstand)).toBeLessThan(104);
      }
      // De eerste actie staat bovenaan.
      expect((await items.first().boundingBox())!.y).toBeLessThan(midden.y - 40);
      await items.nth(2).click();
      await expect(stage.getByText("Gekozen: Geluid")).toBeVisible();
    });
  }
});

test.describe("VerifyCode", () => {
  for (const style of ["css", "tailwind"] as const) {
    test(`verkeerde code, dan de juiste code (${style})`, async ({ page, fouten }) => {
      void fouten;
      await zetVoorkeuren(page, { variant: { framework: "react", style } });
      await page.goto("/docs/componenten/verify-code");
      await wachtOpPagina(page);
      const kaart = page.locator(".docs-preview-stage").first();
      await kaart.getByRole("textbox").first().click();
      await page.keyboard.type("1234");
      await expect(kaart.getByRole("status")).toContainText("klopt niet", { timeout: 4000 });
      await expect(kaart.getByRole("textbox").first()).toBeFocused();
      await page.keyboard.type("3434");
      await expect(kaart.getByRole("group", { name: "Bevestigd" })).toBeVisible({ timeout: 4000 });
      await expect(kaart.getByRole("button", { name: /Verder/ })).toBeFocused();
    });
  }
});

test.describe("Tour", () => {
  for (const style of ["css", "tailwind"] as const)
    for (const scherm of [
      { width: 1280, height: 720 },
      { width: 390, height: 700 },
    ])
      test(`het kaartje staat volledig in beeld, ook bij een schermhoog element (${style}, ${scherm.width}px)`, async ({ page, fouten }) => {
        void fouten;
        await page.setViewportSize(scherm);
        await zetVoorkeuren(page, { variant: { framework: "react", style } });
        await page.goto("/docs/componenten/tour");
        await wachtOpPagina(page);
        await page.addStyleTag({ content: "#tour-status { height: 98vh !important; }" });
        await page.getByRole("button", { name: "Rondleiding starten" }).first().click();
        const kaartje = page.getByRole("dialog");
        for (const titel of ["Zoeken", "Status", "Nieuw item"]) {
          await expect(kaartje).toContainText(titel);
          await page.waitForTimeout(700); // scrollen en verschuiven
          const vak = (await kaartje.boundingBox())!;
          expect(vak.y, titel).toBeGreaterThanOrEqual(0);
          expect(vak.x, titel).toBeGreaterThanOrEqual(0);
          expect(vak.y + vak.height, titel).toBeLessThanOrEqual(scherm.height);
          expect(vak.x + vak.width, titel).toBeLessThanOrEqual(scherm.width);
          await kaartje.getByRole("button", { name: /^(Volgende|Klaar)$/ }).click();
        }
        await expect(kaartje).toHaveCount(0);
      });
});
