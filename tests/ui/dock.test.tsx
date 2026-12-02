/** Dock: de gewone rij en de radiale variant (ronde achtergrond, iconen in een cirkel). */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Dock, DockItem, dockRadius } from "../../packages/ui/src/motion/dock";
import { Dock as TwDock, DockItem as TwDockItem } from "../../packages/ui/src/tailwind/motion/dock";

const LABELS = ["Start", "Zoeken", "Agenda", "Berichten"];

function Radiaal({ open = true, Root = Dock, Item = DockItem }: { open?: boolean; Root?: typeof Dock; Item?: typeof DockItem }) {
  return (
    <Root variant="radial" open={open} radius={100} center={<button type="button">Midden</button>}>
      {LABELS.map((label) => (
        <Item key={label} label={label}>
          <span>{label[0]}</span>
        </Item>
      ))}
    </Root>
  );
}

const slot = (label: string) => screen.getByRole("button", { name: label, hidden: true }).parentElement as HTMLElement;

describe("Dock", () => {
  it("zonder variant blijft het een rij, zonder radiale attributen", () => {
    const { container } = render(
      <Dock>
        <DockItem label="Start">S</DockItem>
      </Dock>
    );
    const dock = container.firstElementChild as HTMLElement;
    expect(dock.className).toContain("lui-dock");
    expect(dock.className).not.toContain("lui-dock-radial");
    expect(dock.getAttribute("data-state")).toBeNull();
    expect(screen.getByRole("button", { name: "Start" })).toBeTruthy();
  });

  it('variant="radial" zet de iconen in een cirkel, het eerste bovenaan', () => {
    const { container } = render(<Radiaal />);
    const dock = container.firstElementChild as HTMLElement;
    expect(dock.className).toContain("lui-dock-radial");
    expect(dock.getAttribute("data-state")).toBe("open");
    expect(dock.style.getPropertyValue("--lui-dock-radius")).toBe("100px");
    // 4 iconen, start op -90°: boven, rechts, onder, links.
    const plaats = (label: string) => [slot(label).style.getPropertyValue("--lui-dock-x"), slot(label).style.getPropertyValue("--lui-dock-y")];
    expect(plaats("Start")).toEqual(["0px", "-100px"]);
    expect(plaats("Zoeken")).toEqual(["100px", "0px"]);
    expect(plaats("Agenda")).toEqual(["0px", "100px"]);
    expect(plaats("Berichten")).toEqual(["-100px", "0px"]);
    expect(screen.getByRole("button", { name: "Midden" }).parentElement?.className).toBe("lui-dock-center");
  });

  it("open={false} vouwt de iconen dicht: niet bereikbaar voor toetsenbord of schermlezer", () => {
    const { container } = render(<Radiaal open={false} />);
    expect((container.firstElementChild as HTMLElement).getAttribute("data-state")).toBe("closed");
    for (const label of LABELS) {
      expect(slot(label).getAttribute("aria-hidden")).toBe("true");
      expect(screen.getByRole("button", { name: label, hidden: true }).getAttribute("tabindex")).toBe("-1");
    }
    expect(screen.queryByRole("button", { name: "Start" })).toBeNull();
    expect(screen.getByRole("button", { name: "Midden" })).toBeTruthy();
  });

  it("de knop in het midden kan het menu open en dicht zetten", () => {
    function Wissel() {
      const [open, setOpen] = React.useState(false);
      return (
        <Dock variant="radial" open={open} center={<button type="button" onClick={() => setOpen(!open)}>Menu</button>}>
          <DockItem label="Start">S</DockItem>
        </Dock>
      );
    }
    render(<Wissel />);
    expect(screen.queryByRole("button", { name: "Start" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("button", { name: "Start" })).toBeTruthy();
  });

  it("de standaardstraal groeit met het aantal iconen en laat ruimte voor het midden", () => {
    expect(dockRadius(3, 42, 68)).toBe(84);
    expect(dockRadius(12, 42, 68)).toBeGreaterThan(dockRadius(6, 42, 68));
  });

  it("de Tailwind-versie plaatst de iconen op dezelfde manier", () => {
    render(<Radiaal Root={TwDock as typeof Dock} Item={TwDockItem as typeof DockItem} />);
    expect(slot("Zoeken").style.getPropertyValue("--lui-dock-x")).toBe("100px");
    expect(slot("Zoeken").className.replace(/--lui-[\w-]+/g, "")).not.toMatch(/\blui-/);
  });
});
