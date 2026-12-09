/** Video-reeks 9, deel C: DotMatrix en CategoryBar met tooltips. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as DmCss from "../../packages/ui/src/components/dot-matrix";
import * as DmTw from "../../packages/ui/src/tailwind/dot-matrix";
import * as CbCss from "../../packages/ui/src/components/category-bar";
import * as CbTw from "../../packages/ui/src/tailwind/category-bar";

describe.each([
  ["CSS", DmCss],
  ["Tailwind", DmTw],
])("DotMatrix (%s)", (_, M) => {
  it("kleurt per niveau en leest waarden voor met de pijltoetsen", () => {
    const { container } = render(<M.DotMatrix label="Omzet" data={[0, 25, 50, 100]} columns={2} format={(v) => `€${v}`} />);
    expect(screen.getByRole("group", { name: "Omzet: totaal €175" })).toBeTruthy();
    const niveaus = Array.from(container.querySelectorAll("i")).map((i) => i.getAttribute("data-level"));
    expect(niveaus).toEqual(["0", "1", "2", "4"]);
    const raster = screen.getByRole("img");
    fireEvent.keyDown(raster, { key: "ArrowRight" });
    expect(raster.getAttribute("aria-label")).toBe("Dag 1: €0");
    fireEvent.keyDown(raster, { key: "ArrowDown" });
    expect(raster.getAttribute("aria-label")).toBe("Dag 3: €50");
    fireEvent.keyDown(raster, { key: "End" });
    expect(raster.getAttribute("aria-label")).toBe("Dag 4: €100");
    expect(container.querySelector("[data-active]")).toBe(container.querySelectorAll("i")[3]);
  });
});

describe.each([
  ["CSS", CbCss],
  ["Tailwind", CbTw],
])("CategoryBar interactief (%s)", (_, M) => {
  it("toont een tooltip bij focus", () => {
    render(
      <M.CategoryBar
        interactive
        formatValue={(v) => `${v} GB`}
        data={[
          { label: "In cache", value: 25, description: "Uit de cache" },
          { label: "Gemist", value: 75 },
        ]}
      />
    );
    const stuk = screen.getByRole("img", { name: "In cache: 25 GB (25%)" });
    expect(stuk.getAttribute("tabindex")).toBe("0");
    fireEvent.focus(stuk);
    expect(stuk.textContent).toContain("Uit de cache");
    fireEvent.blur(stuk);
    expect(stuk.textContent).toBe("");
  });

  it("zonder interactive blijft alles zoals het was", () => {
    render(<M.CategoryBar data={[1, 2]} />);
    expect(screen.queryAllByRole("img").length).toBe(0);
  });
});
