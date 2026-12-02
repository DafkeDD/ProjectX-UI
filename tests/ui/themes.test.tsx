/**
 * Tests voor de kleurthema's (paletten): ThemeProvider, PalettePicker, ThemeScript
 * en de gegenereerde themes.css / tailwind.css.
 */
import * as React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PALETTES, PalettePicker, ThemeProvider, ThemeScript, useTheme } from "../../packages/ui/src";

const styles = join(__dirname, "../../packages/ui/src/styles");

function Huidig() {
  const { palette } = useTheme();
  return <output aria-label="palet">{palette}</output>;
}

describe("paletten in ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-palette");
  });

  it("zet standaard data-palette=dafkedd op <html>", () => {
    render(<ThemeProvider><Huidig /></ThemeProvider>);
    expect(document.documentElement.getAttribute("data-palette")).toBe("dafkedd");
    expect(screen.getByLabelText("palet").textContent).toBe("dafkedd");
  });

  it("respecteert defaultPalette", () => {
    render(<ThemeProvider defaultPalette="oceaan"><Huidig /></ThemeProvider>);
    expect(document.documentElement.getAttribute("data-palette")).toBe("oceaan");
  });

  it("PalettePicker wisselt het thema en onthoudt de keuze", () => {
    render(<ThemeProvider><PalettePicker /><Huidig /></ThemeProvider>);
    const roos = screen.getByRole("radio", { name: "Roos" });
    expect(roos.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(roos);
    expect(roos.getAttribute("aria-checked")).toBe("true");
    expect(document.documentElement.getAttribute("data-palette")).toBe("roos");
    expect(localStorage.getItem("lui-theme-palette")).toBe("roos");
  });

  it("leest een bewaard thema terug", () => {
    localStorage.setItem("lui-theme-palette", "bos");
    render(<ThemeProvider><Huidig /></ThemeProvider>);
    expect(screen.getByLabelText("palet").textContent).toBe("bos");
  });

  it("ThemeScript zet het palet al vóór de eerste paint", () => {
    const { container } = render(<ThemeScript defaultPalette="neutraal" />);
    const code = container.querySelector("script")?.innerHTML ?? "";
    expect(code).toContain("data-palette");
    expect(code).toContain("neutraal");
  });
});

describe("themes.css", () => {
  const css = readFileSync(join(styles, "themes.css"), "utf8");

  it("heeft voor elk palet een licht-, donker- en systeemblok", () => {
    for (const { value } of PALETTES) {
      expect(css).toContain(`[data-palette="${value}"] {`);
      expect(css).toContain(`[data-theme="dark"][data-palette="${value}"]`);
      expect(css).toMatch(new RegExp(`prefers-color-scheme: dark\\)[^}]*data-palette="${value}"`));
    }
  });

  it("wordt na tokens.css geïmporteerd", () => {
    const index = readFileSync(join(styles, "index.css"), "utf8");
    expect(index.indexOf("themes.css")).toBeGreaterThan(index.indexOf("tokens.css"));
  });

  it("tailwind.css verwijst enkel naar tokens (geen vaste kleuren), zodat utilities het thema volgen", () => {
    const tw = readFileSync(join(styles, "tailwind.css"), "utf8");
    expect(tw).toContain("@theme inline");
    expect(tw.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
  });
});

describe("ImageCompare", () => {
  it("zet de scheidingslijn met een geldige style-property (geen React-waarschuwing)", async () => {
    const { ImageCompare } = await import("../../packages/ui/src");
    const fouten: unknown[] = [];
    const origineel = console.error;
    console.error = (...args: unknown[]) => fouten.push(args);
    try {
      const { container } = render(<ImageCompare before="a.png" after="b.png" />);
      const lijn = container.querySelector(".lui-compare-line") as HTMLElement;
      expect(lijn.style.insetInlineStart).toBe("50%");
    } finally {
      console.error = origineel;
    }
    expect(fouten.filter((f) => String(f).includes("Unsupported style property"))).toEqual([]);
  });
});

describe("thema Terra", () => {
  const css = readFileSync(join(styles, "themes.css"), "utf8");
  const blok = (selector: string) => {
    const start = css.indexOf(selector);
    return css.slice(start, css.indexOf("}", start));
  };

  it("staat in de lijst en in de PalettePicker", () => {
    expect(PALETTES.map((p) => p.value)).toContain("terra");
    render(<ThemeProvider><PalettePicker aria-label="Kleurthema" /></ThemeProvider>);
    expect(screen.getByRole("radio", { name: "Terra" })).toBeTruthy();
  });

  it("donker: pagina #191919 en warmbruine vlakken #2e211b (kleur 1 en 2)", () => {
    const donker = blok('[data-theme="dark"][data-palette="terra"]');
    expect(donker).toContain("--bg: #191919;");
    expect(donker).toContain("--surface-2: #2e211b;");
    expect(donker).toContain("--accent-tint: #2e211b;");
  });
});

