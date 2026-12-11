/** Video-reeks 11, deel C: ShapeLoader, MapPin, BinList en SizeFinder. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as SlCss from "../../packages/ui/src/components/shape-loader";
import * as SlTw from "../../packages/ui/src/tailwind/shape-loader";
import * as MpCss from "../../packages/ui/src/components/map-pin";
import * as MpTw from "../../packages/ui/src/tailwind/map-pin";
import * as BlCss from "../../packages/ui/src/components/bin-list";
import * as BlTw from "../../packages/ui/src/tailwind/bin-list";
import * as SfCss from "../../packages/ui/src/components/size-finder";
import * as SfTw from "../../packages/ui/src/tailwind/size-finder";

describe.each([
  ["CSS", SlCss],
  ["Tailwind", SlTw],
])("ShapeLoader (%s)", (_, M) => {
  it("is een status met het label", () => {
    render(<M.ShapeLoader label="Even geduld" />);
    expect(screen.getByRole("status").textContent).toContain("Even geduld");
  });
  it("showLabel={false} houdt het label alleen voor schermlezers", () => {
    render(<M.ShapeLoader label="Laden" showLabel={false} />);
    expect(screen.getByText("Laden").className).toMatch(/sr-only|w-\[1px\]/);
  });
});

describe.each([
  ["CSS", MpCss],
  ["Tailwind", MpTw],
])("MapPin (%s)", (_, M) => {
  it("pijltjes verzetten de pin met 4%", () => {
    const onChange = vi.fn();
    render(<M.MapPin defaultValue={{ x: 50, y: 50 }} onChange={onChange} label="Hier" />);
    const kaart = screen.getByRole("application");
    fireEvent.keyDown(kaart, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 54, y: 50 });
    fireEvent.keyDown(kaart, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 54, y: 46 });
    expect(screen.getByText("Pin op 54% van links en 46% van boven")).toBeTruthy();
  });
  it("blijft binnen de kaart", () => {
    const onChange = vi.fn();
    render(<M.MapPin defaultValue={{ x: 98, y: 2 }} onChange={onChange} />);
    const kaart = screen.getByRole("application");
    fireEvent.keyDown(kaart, { key: "ArrowRight" });
    fireEvent.keyDown(kaart, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith({ x: 100, y: 0 });
  });
  it("zonder interactive is het een afbeelding", () => {
    render(<M.MapPin interactive={false} texts={{ map: "Afhaalpunt" }} />);
    expect(screen.getByRole("img", { name: "Afhaalpunt" })).toBeTruthy();
  });
});

describe.each([
  ["CSS", BlCss],
  ["Tailwind", BlTw],
])("BinList (%s)", (_, M) => {
  const ITEMS = [
    { id: "a", label: "Rapport.pdf" },
    { id: "b", label: "Notities.txt" },
  ];
  it("verwijdert een item en telt de prullenbak", () => {
    const onRemove = vi.fn();
    render(<M.BinList defaultItems={ITEMS} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Rapport.pdf verwijderen" }));
    expect(onRemove).toHaveBeenCalledWith(ITEMS[0]);
    expect(screen.queryByText("Rapport.pdf")).toBeNull();
    expect(screen.getByText("1 in de prullenbak")).toBeTruthy();
  });
  it("toont de lege tekst als alles weg is", () => {
    render(<M.BinList defaultItems={ITEMS.slice(0, 1)} texts={{ empty: "Leeg!" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Rapport.pdf verwijderen" }));
    expect(screen.getByText("Leeg!")).toBeTruthy();
  });
  it("gestuurd: het item blijft tot de ouder het weghaalt", () => {
    const onRemove = vi.fn();
    render(<M.BinList items={ITEMS} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Notities.txt verwijderen" }));
    expect(onRemove).toHaveBeenCalledWith(ITEMS[1]);
    expect(screen.getByText("Notities.txt")).toBeTruthy();
  });
});

describe.each([
  ["CSS", SfCss],
  ["Tailwind", SfTw],
])("SizeFinder (%s)", (_, M) => {
  it("berekent de maat uit lengte, bouw en pasvorm", () => {
    expect(M.berekenMaat({ height: 172, build: 1, fit: 1 }, 6, 150, 200)).toBe(2);
    expect(M.berekenMaat({ height: 200, build: 2, fit: 2 }, 6, 150, 200)).toBe(5);
    expect(M.berekenMaat({ height: 150, build: 0, fit: 0 }, 6, 150, 200)).toBe(0);
  });
  it("lengte, bouw en pasvorm veranderen de maat", () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    render(<M.SizeFinder onChange={onChange} onSubmit={onSubmit} />);
    expect(screen.getByRole("img", { name: "Jouw maat: M" })).toBeTruthy();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "190" } });
    expect(onChange).toHaveBeenLastCalledWith("XL", { height: 190, build: 1, fit: 1 });
    fireEvent.click(screen.getByRole("radio", { name: "Smal" }));
    expect(onChange).toHaveBeenLastCalledWith("L", { height: 190, build: 0, fit: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Bekijk in L" }));
    expect(onSubmit).toHaveBeenCalledWith("L", { height: 190, build: 0, fit: 1 });
  });
  it("pijltjes wisselen binnen een radiogroep", () => {
    render(<M.SizeFinder />);
    const groep = screen.getByRole("radiogroup", { name: "Pasvorm" });
    fireEvent.keyDown(groep, { key: "ArrowRight" });
    expect(screen.getByRole("radio", { name: "Ruim" }).getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Ruim" }));
  });
});
