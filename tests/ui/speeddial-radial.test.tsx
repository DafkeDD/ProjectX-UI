/** SpeedDial layout="radial": acties rondom de knop, elk met een eigen hoek. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/fab";
import * as Tw from "../../packages/ui/src/tailwind/fab";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("SpeedDial radiaal (%s)", (_, F) => {
  it("verdeelt de acties over de cirkel en opent en sluit", () => {
    const kies = vi.fn();
    render(
      <F.SpeedDial position="static" layout="radial" label="Toevoegen" radius={80}>
        <F.SpeedDialAction icon={<span />} label="Foto" onClick={kies} />
        <F.SpeedDialAction icon={<span />} label="Video" />
        <F.SpeedDialAction icon={<span />} label="Notitie" />
        <F.SpeedDialAction icon={<span />} label="Locatie" />
      </F.SpeedDial>
    );
    const knop = screen.getByRole("button", { name: "Toevoegen" });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(knop);
    expect(knop.getAttribute("aria-expanded")).toBe("true");
    const items = screen.getAllByRole("menuitem");
    expect(items.map((i) => i.style.getPropertyValue("--lui-sd-a"))).toEqual(["-90deg", "0deg", "90deg", "180deg"]);
    expect(knop.closest("[data-layout]")!.getAttribute("style")).toContain("--lui-sd-r: 80px");
    fireEvent.click(screen.getByRole("menuitem", { name: /Foto/ }));
    expect(kies).toHaveBeenCalled();
    fireEvent.keyDown(knop, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("met een sweep kleiner dan 360 komen eerste en laatste actie op de randen", () => {
    render(
      <F.SpeedDial position="static" layout="radial" defaultOpen startAngle={-180} sweep={90}>
        <F.SpeedDialAction icon={<span />} label="A" />
        <F.SpeedDialAction icon={<span />} label="B" />
        <F.SpeedDialAction icon={<span />} label="C" />
      </F.SpeedDial>
    );
    expect(screen.getAllByRole("menuitem").map((i) => i.style.getPropertyValue("--lui-sd-a"))).toEqual(["-180deg", "-135deg", "-90deg"]);
  });
});
