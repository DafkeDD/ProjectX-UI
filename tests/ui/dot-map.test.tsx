/** DotMap en DatePriceStrip: stippen, routes, inzoomen, en een dag kiezen met prijzen. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as CssMap from "../../packages/ui/src/components/dot-map";
import * as TwMap from "../../packages/ui/src/tailwind/dot-map";
import * as CssDps from "../../packages/ui/src/components/date-price-strip";
import * as TwDps from "../../packages/ui/src/tailwind/date-price-strip";

const BRU = { lon: 4.4, lat: 50.8, label: "Brussel" };
const BOM = { lon: 72.9, lat: 19.1, label: "Mumbai" };

describe.each([
  ["CSS", CssMap],
  ["Tailwind", TwMap],
])("DotMap (%s)", (_, M) => {
  it("tekent land in stippen, een boog per route en een label per eindpunt", () => {
    const { container } = render(<M.DotMap role="img" aria-label="Route" routes={[{ from: BRU, to: BOM }]} />);
    const paden = container.querySelectorAll("svg path");
    expect(paden).toHaveLength(2);
    // Honderden stippen in één pad.
    expect((paden[0].getAttribute("d") ?? "").split("M").length).toBeGreaterThan(800);
    expect(paden[1].getAttribute("d")).toBe(M.dotMapArc(BRU, BOM));
    expect(screen.getByText("Brussel")).toBeTruthy();
    expect(screen.getByText("Mumbai")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Route" })).toBeTruthy();
  });

  it("Brussel ligt op land en de Atlantische Oceaan niet", () => {
    const { container } = render(<M.DotMap />);
    const d = container.querySelector("svg path")!.getAttribute("d")!;
    // Stippen staan op het midden van een vakje van 3°: x = (lon + 170) / 3, y = (78 - lat) / 3.
    const heeft = (lon: number, lat: number) => {
      const x = Math.floor((lon + 170) / 3) + 0.5;
      const y = Math.floor((78 - lat) / 3) + 0.5;
      return new RegExp(`M${x - 0.3} ${y}a`).test(d);
    };
    expect(heeft(4.4, 50.8)).toBe(true);
    expect(heeft(-35, 40)).toBe(false);
  });

  it("de boog bolt naar boven uit, bounds zoomt in en animated staat standaard aan", () => {
    const [, , cy] = M.dotMapArc(BRU, BOM).match(/Q([\d.-]+) ([\d.-]+)/)!.map(Number);
    expect(cy).toBeLessThan((78 - 50.8) / 3);
    const { container, rerender } = render(<M.DotMap bounds={[-20, 0, 100, 60]} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe(`${150 / 3} ${18 / 3} ${120 / 3} ${60 / 3}`);
    expect(container.firstElementChild?.hasAttribute("data-animated")).toBe(true);
    rerender(<M.DotMap animated={false} />);
    expect(container.firstElementChild?.hasAttribute("data-animated")).toBe(false);
  });
});

const DAGEN = [
  { value: "17", label: "do 17", price: 673 },
  { value: "18", label: "vr 18", price: 599 },
  { value: "19", label: "za 19", price: null },
  { value: "20", label: "zo 20", price: 566 },
];

describe.each([
  ["CSS", CssDps],
  ["Tailwind", TwDps],
])("DatePriceStrip (%s)", (_, M) => {
  it("is een radiogroep; de goedkoopste dag is gemarkeerd en een dag zonder prijs is niet te kiezen", () => {
    render(<M.DatePriceStrip items={DAGEN} />);
    expect(screen.getByRole("radiogroup", { name: "Vertrekdatum" })).toBeTruthy();
    const dagen = screen.getAllByRole("radio");
    expect(dagen).toHaveLength(4);
    expect(dagen[0].getAttribute("aria-checked")).toBe("true");
    expect(dagen[3].hasAttribute("data-cheapest")).toBe(true);
    expect(dagen[3].textContent).toContain("laagste prijs");
    expect((dagen[2] as HTMLButtonElement).disabled).toBe(true);
    expect(dagen[2].textContent).toContain("—");
    expect(dagen[1].textContent).toContain("599");
  });

  it("klikken en pijltoetsen kiezen een dag en slaan lege dagen over", () => {
    const kies = vi.fn();
    render(<M.DatePriceStrip items={DAGEN} defaultValue="18" onValueChange={kies} />);
    const dag18 = screen.getByRole("radio", { name: /vr 18/ });
    expect(dag18.tabIndex).toBe(0);
    fireEvent.keyDown(dag18, { key: "ArrowRight" });
    expect(kies).toHaveBeenLastCalledWith("20");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: /zo 20/ }));
    fireEvent.keyDown(dag18, { key: "Home" });
    expect(kies).toHaveBeenLastCalledWith("17");
    fireEvent.click(screen.getByRole("radio", { name: /zo 20/ }));
    expect(kies).toHaveBeenLastCalledWith("20");
  });

  it("pijlknoppen verschijnen alleen met onPrevious/onNext, en formatPrice past de prijs aan", () => {
    const volgende = vi.fn();
    const { rerender } = render(<M.DatePriceStrip items={DAGEN} />);
    expect(screen.queryByRole("button", { name: "Volgende dagen" })).toBeNull();
    rerender(<M.DatePriceStrip items={DAGEN} onNext={volgende} formatPrice={(p) => `${p} EUR`} />);
    fireEvent.click(screen.getByRole("button", { name: "Volgende dagen" }));
    expect(volgende).toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: /vr 18/ }).textContent).toContain("599 EUR");
  });
});
