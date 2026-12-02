/**
 * Tests voor de Tailwind-varianten in packages/ui/src/tailwind: zelfde API als de
 * plain-CSS-versie, geen lui-klassen of hex-kleuren, en het gedrag van de
 * componenten met eigen logica.
 */
import * as React from "react";
import { readdirSync, readFileSync } from "node:fs";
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

const src = join(__dirname, "../../packages/ui/src");
const twDir = join(src, "tailwind");
const twFiles = readdirSync(twDir).filter((f) => f.endsWith(".tsx"));

/** Namen van geëxporteerde waarden (geen types) in een bronbestand. */
function exportedValues(file: string): string[] {
  const code = readFileSync(file, "utf8");
  const names = [...code.matchAll(/export\s+(?:const|function|class)\s+(\w+)/g)].map((m) => m[1]);
  for (const m of code.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(",")) if (part.trim()) names.push(part.trim());
  }
  return names.sort();
}

describe("structuur van de Tailwind-varianten", () => {
  it("er zijn Tailwind-varianten", () => {
    expect(twFiles.length).toBeGreaterThan(0);
  });

  it.each(twFiles)("%s exporteert dezelfde componenten als de plain-CSS-versie", (file) => {
    const css = exportedValues(join(src, "components", file));
    expect(exportedValues(join(twDir, file))).toEqual(css);
  });

  it.each(twFiles)("%s gebruikt geen lui-klassen, geen hex-kleuren en cn uit ./tw", (file) => {
    const code = readFileSync(join(twDir, file), "utf8");
    // --lui-… custom properties mogen wel; klassenamen als "lui-btn" niet.
    expect(code.replace(/--lui-[\w-]+/g, "")).not.toMatch(/\blui-[a-z]/);
    expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(code).not.toMatch(/from "\.\.\/lib\/cn"/);
    expect(code).toMatch(/from "\.\/tw"/);
  });

  it("tailwind.css definieert de varianten en animaties die de componenten gebruiken", () => {
    const css = readFileSync(join(src, "styles/tailwind.css"), "utf8");
    for (const naam of ["can-hover", "can-active", "fx-on", "logout-ready"]) {
      expect(css).toContain(`@custom-variant ${naam}`);
    }
    for (const code of twFiles.map((f) => readFileSync(join(twDir, f), "utf8"))) {
      for (const [, anim] of code.matchAll(/animate-([a-z-]+)/g)) {
        if (anim === "none") continue;
        expect(css, `animate-${anim}`).toContain(`--animate-${anim}:`);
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
