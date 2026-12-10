/**
 * Tests voor de Tailwind-varianten in packages/ui/src/tailwind: zelfde API als de
 * plain-CSS-versie, geen lui-klassen of hex-kleuren, en het gedrag van de
 * componenten met eigen logica.
 */
import * as React from "react";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { cn } from "../../packages/ui/src/tailwind/tw";
import { Button } from "../../packages/ui/src/tailwind/button";
import { Chip } from "../../packages/ui/src/tailwind/chip";
import { CopyButton } from "../../packages/ui/src/tailwind/copy-button";
import { Avatar, AvatarGroup } from "../../packages/ui/src/tailwind/avatar";
import { Text } from "../../packages/ui/src/tailwind/text";
import { LogoutButton } from "../../packages/ui/src/tailwind/logout-button";
import { FxButton } from "../../packages/ui/src/tailwind/fx-button";
import { ThemeProvider as CssThemeProvider } from "../../packages/ui/src/components/theme";
import { useTheme as twUseTheme } from "../../packages/ui/src/tailwind/theme";
import { sharedContext } from "../../packages/ui/src/lib/shared-context";
import { hasTailwindVersion, tailwindFile } from "../../apps/docs/lib/source";

const src = join(__dirname, "../../packages/ui/src");
const twDir = join(src, "tailwind");
const twCss = readFileSync(join(src, "styles/tailwind.css"), "utf8");

/**
 * Alle Tailwind-bestanden met hun bron: tailwind/x.tsx hoort bij components/x.tsx
 * (of lib/x.tsx voor omgezette hulpjes zoals chart-utils), tailwind/motion/x.tsx bij motion/x.tsx.
 */
const twFiles = [
  ...readdirSync(twDir).filter((f) => f.endsWith(".tsx")).map((f) => ({
    file: f,
    bron: existsSync(join(src, "components", f)) ? join(src, "components", f) : join(src, "lib", f),
  })),
  ...readdirSync(join(twDir, "motion")).filter((f) => f.endsWith(".tsx")).map((f) => ({
    file: `motion/${f}`,
    bron: join(src, "motion", f),
  })),
];

/** Namen van geëxporteerde waarden (geen types) in een bronbestand. */
function exportedValues(file: string): string[] {
  const code = readFileSync(file, "utf8");
  const names = [...code.matchAll(/export\s+(?:const|function|class)\s+(\w+)/g)].map((m) => m[1]);
  for (const m of code.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(",")) if (part.trim() && !part.trim().startsWith("type ")) names.push(part.trim());
  }
  return names.sort();
}

/** Keyframe-namen uit tailwind.css en base.css: "lui-spin" in [animation:lui-spin_…] is geen klasse. */
const keyframeNamen = new Set(
  [twCss, readFileSync(join(src, "styles/base.css"), "utf8")].flatMap((css) => [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]))
);

const zonderCommentaar = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("structuur van de Tailwind-varianten", () => {
  it("bewaart in localStorage onder dezelfde sleutel als de CSS-versie (BUG: het omzetscript maakte er \"\" van)", () => {
    const sleutel = (pad: string) => [...readFileSync(pad, "utf8").matchAll(/storageKey = "([^"]*)"/g)].map((m) => m[1]);
    for (const { file, bron } of twFiles) {
      expect(sleutel(join(twDir, file)), file).toEqual(sleutel(bron));
    }
  });

  it("elke component met eigen CSS heeft een Tailwind-variant", () => {
    const zonder = readdirSync(join(src, "components"))
      .filter((f) => f.endsWith(".tsx") && existsSync(join(src, "components", f.replace(/\.tsx$/, ".css"))))
      .filter((f) => !existsSync(join(twDir, f)));
    expect(zonder).toEqual([]);
    const motion = readdirSync(join(src, "motion"))
      .filter((f) => f.endsWith(".tsx") && readFileSync(join(src, "motion", f), "utf8").includes("lui-"))
      .filter((f) => !existsSync(join(twDir, "motion", f)));
    expect(motion).toEqual([]);
  });

  it.each(twFiles)("$file exporteert dezelfde componenten als de plain-CSS-versie", ({ file, bron }) => {
    expect(exportedValues(join(twDir, file))).toEqual(exportedValues(bron));
  });

  it.each(twFiles)("$file gebruikt geen lui-klassen, geen nieuwe hex-kleuren en cn uit tw", ({ file, bron }) => {
    const code = zonderCommentaar(readFileSync(join(twDir, file), "utf8"));
    // Mag wel: --lui-… custom properties, data-lui-… attributen, keyframe-namen en
    // id-voorvoegsels (`lui-checkbox-${id}`) en opslagsleutels (storageKey = "lui-theme": die moet
    // gelijk zijn aan de CSS-versie, anders raakt een bewaard thema of cookiekeuze kwijt).
    // Klassenamen als "lui-btn" niet.
    const sleutels = new Set([...code.matchAll(/storageKey = "(lui-[a-z-]+)"/g)].map((m) => m[1]));
    const klassen = [...code.matchAll(/(?<![\w-])lui-[a-z][a-z0-9-]*/g)]
      .map((m) => m[0])
      .filter((naam) => !keyframeNamen.has(naam) && !naam.endsWith("-") && !sleutels.has(naam));
    expect(klassen).toEqual([]);
    // Hex-waarden alleen als de bron (tsx of css) ze al had: wit/zwart, kleurkiezer, mockup.
    const bronCss = /[\\/]motion[\\/]/.test(bron) ? join(src, "motion/motion.css") : bron.replace(/\.tsx$/, ".css");
    const bronCode = readFileSync(bron, "utf8") + (existsSync(bronCss) ? readFileSync(bronCss, "utf8") : "");
    const hex = [...code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0]).filter((h) => !bronCode.includes(h));
    expect(hex).toEqual([]);
    expect(code).not.toMatch(/from "(\.\.\/)+lib\/cn"/);
    if (/\bcn\(/.test(code)) expect(code).toMatch(/from "(\.\/|\.\.\/)tw"/);
  });

  it("een elementnaam staat vóór de & in een variant ([a&:hover], niet [&a:hover], dat geen geldige CSS geeft)", () => {
    const fout: string[] = [];
    for (const { file } of twFiles) {
      for (const [m] of readFileSync(join(twDir, file), "utf8").matchAll(/\[&(?:a|button|input|div|span|li|img|svg)[\]:.[]/g)) fout.push(`${file}: ${m}`);
    }
    expect(fout).toEqual([]);
  });

  it("samengevoegde klassen botsen niet (de latere lui-klasse wint, zoals in CSS)", () => {
    const fout: string[] = [];
    for (const { file } of twFiles) {
      for (const [, klassen] of readFileSync(join(twDir, file), "utf8").matchAll(/className="([^"]+)"/g)) {
        const lijst = klassen.split(/\s+/);
        if (lijst.includes("flex-1") && lijst.some((k) => k.startsWith("[flex:"))) fout.push(`${file}: flex-1 + [flex:…]`);
        if (lijst.includes("border-solid") && lijst.includes("border-dashed")) fout.push(`${file}: border-solid + border-dashed`);
      }
    }
    expect(fout).toEqual([]);
  });

  it("tailwind.css definieert de varianten en animaties die de componenten gebruiken", () => {
    const css = twCss;
    for (const naam of ["can-hover", "can-active", "fx-on", "logout-ready"]) {
      expect(css).toContain(`@custom-variant ${naam}`);
    }
    for (const code of twFiles.map(({ file }) => readFileSync(join(twDir, file), "utf8"))) {
      for (const [, anim] of code.matchAll(/animate-([a-z-]+)/g)) {
        if (anim === "none") continue;
        expect(css, `animate-${anim}`).toContain(`--animate-${anim}:`);
      }
      // [animation:lui-x_…] verwijst naar een keyframe die in tailwind.css moet staan.
      for (const [, naam] of code.matchAll(/\[animation:(lui-[a-z0-9-]+)/g)) {
        expect(keyframeNamen.has(naam), naam).toBe(true);
      }
    }
  });
});

describe("cn (tailwind-merge met onze thema-namen)", () => {
  it("laat een latere klasse winnen", () => {
    expect(cn("h-10 px-4", "h-12")).toBe("px-4 h-12");
  });

  it("ziet text-md (maat) en text-text-2 (kleur) niet als conflict", () => {
    expect(cn("text-sm text-text-2", "text-md")).toBe("text-text-2 text-md");
    expect(cn("text-text-2", "text-accent")).toBe("text-accent");
    expect(cn("rounded-sm", "rounded-xl")).toBe("rounded-xl");
  });

  it("className van buitenaf overschrijft de standaardklassen van Button", () => {
    render(<Button className="h-12">Opslaan</Button>);
    const knop = screen.getByRole("button", { name: "Opslaan" });
    expect(knop.className).toContain("h-12");
    expect(knop.className).not.toContain("h-[calc(40px*var(--density))]");
  });
});

describe("gedrag van de Tailwind-componenten", () => {
  afterEach(() => vi.useRealTimers());

  it("Chip: aria-pressed en verwijderen zonder de chip zelf te klikken", () => {
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(<Chip selected onClick={onClick} onRemove={onRemove}>Open</Chip>);
    expect(screen.getByRole("button", { name: /Open/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Verwijderen" }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("CopyButton kopieert naar het klembord en meldt dat", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopied = vi.fn();
    render(<CopyButton value="BE 0123" onCopied={onCopied} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Kopiëren" }));
    });
    expect(writeText).toHaveBeenCalledWith("BE 0123");
    expect(onCopied).toHaveBeenCalledWith("BE 0123");
    expect(screen.getByRole("button", { name: "Gekopieerd" })).toBeTruthy();
  });

  it("Avatar toont initialen en AvatarGroup telt de rest", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Annelies Peeters" />
        <Avatar name="Dirk Vos" />
        <Avatar name="Els Maes" />
      </AvatarGroup>
    );
    expect(screen.getByText("AP")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
    expect(screen.queryByText("EM")).toBeNull();
  });

  it("Text kiest het element bij de variant en zet lines via een variabele", () => {
    render(
      <>
        <Text variant="h2">Titel</Text>
        <Text lines={2}>Lang</Text>
      </>
    );
    expect(screen.getByRole("heading", { level: 2, name: "Titel" })).toBeTruthy();
    const lang = screen.getByText("Lang");
    expect(lang.style.getPropertyValue("--lines")).toBe("2");
    expect(lang.className).toContain("line-clamp-[var(--lines)]");
  });

  it("LogoutButton wandelt weg, roept onLogout aan en zet zich terug", async () => {
    vi.useFakeTimers();
    const onLogout = vi.fn();
    render(<LogoutButton onLogout={onLogout} duration={500} resetAfter={1000} />);
    const knop = screen.getByRole("button", { name: /Uitloggen/ });
    expect(knop.getAttribute("data-state")).toBe("idle");
    fireEvent.click(knop);
    expect(knop.getAttribute("data-state")).toBe("leaving");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(knop.getAttribute("data-state")).toBe("gone");
    expect(onLogout).toHaveBeenCalledOnce();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(knop.getAttribute("data-state")).toBe("idle");
  });

  it("FxButton typewriter typt het hoverLabel bij hover", async () => {
    vi.useFakeTimers();
    render(<FxButton effect="typewriter" hoverLabel="Hallo">Quantum</FxButton>);
    const knop = screen.getByRole("button", { name: "Quantum" });
    expect(knop.getAttribute("data-slot")).toBe("fx-button");
    fireEvent.mouseEnter(knop);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(70 * 5);
    });
    expect(knop.textContent).toBe("Hallo");
    fireEvent.mouseLeave(knop);
    expect(knop.textContent).toBe("Quantum");
  });

  it("FxButton toon en maat komen als data-attribuut en variabele mee", () => {
    render(<FxButton effect="shine" tone="sunset" size="lg">Supernova</FxButton>);
    const knop = screen.getByRole("button", { name: "Supernova" });
    expect(knop.getAttribute("data-tone")).toBe("sunset");
    expect(knop.className).toContain("[--lui-fx-h:calc(48px*var(--density))]");
  });
});

describe("plain CSS en Tailwind samen", () => {
  it("sharedContext geeft per sleutel altijd dezelfde context", () => {
    expect(sharedContext("test-sleutel")).toBe(sharedContext("test-sleutel"));
    expect(sharedContext("test-sleutel")).not.toBe(sharedContext("andere-sleutel"));
  });

  it("useTheme uit de Tailwind-versie ziet de ThemeProvider uit de plain-CSS-versie", () => {
    function Lezer() {
      return <span>{twUseTheme().palette}</span>;
    }
    render(
      <CssThemeProvider defaultPalette="oceaan">
        <Lezer />
      </CssThemeProvider>
    );
    expect(screen.getByText("oceaan")).toBeTruthy();
  });
});

describe("docs: Tailwind-versies en demo's", () => {
  const docs = join(__dirname, "../../apps/docs");

  it("tailwindFile zoekt de juiste tegenhanger", () => {
    expect(tailwindFile("button.tsx")).toBe("tailwind/button.tsx");
    expect(tailwindFile("../motion/marquee.tsx")).toBe("tailwind/motion/marquee.tsx");
    expect(tailwindFile("button.css")).toBeNull();
    expect(tailwindFile("../icons/icon.tsx")).toBeNull();
    expect(tailwindFile("../motion/use-action.ts")).toBeNull();
  });

  it("hasTailwindVersion: ja voor alle componenten uit de catalogus", async () => {
    const { COMPONENTS } = await import("../../apps/docs/content/catalog");
    const zonder = COMPONENTS.filter((c) => !hasTailwindVersion(c.slug, c.files, src)).map((c) => c.slug);
    expect(zonder).toEqual([]);
    expect(hasTailwindVersion("bestaat-niet", ["bestaat-niet.tsx", "bestaat-niet.css"], src)).toBe(false);
  });

  it("de Tailwind-demo's gebruiken geen losse lui-klassen meer", () => {
    const dir = join(docs, "demos-tw");
    const fout = readdirSync(dir)
      .filter((f) => f.endsWith(".tsx"))
      .flatMap((f) => [...readFileSync(join(dir, f), "utf8").matchAll(/(?<![\w-])lui-[a-z][a-z0-9-]*/g)].map((m) => `${f}: ${m[0]}`))
      .filter((r) => !keyframeNamen.has(r.split(": ")[1]));
    expect(fout).toEqual([]);
  });

  it("de opgemaakte HTML zet geen witruimte binnen inline-tekst (whitespace-pre-wrap blijft juist)", () => {
    const html = readFileSync(join(docs, "content/html/tailwind/editable-basic.html"), "utf8");
    expect(html).toMatch(/whitespace-pre-wrap"\s*>Kwartaalrapport Q3</);
  });
});
