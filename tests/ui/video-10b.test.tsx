/** Video-reeks 10, deel B: TabDock-kleuren, Sidebar-flyouts, SpeedDial-rij, PushMenu, FoldMenu en MorphPanel. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as TdCss from "../../packages/ui/src/components/tab-dock";
import * as TdTw from "../../packages/ui/src/tailwind/tab-dock";
import * as SbCss from "../../packages/ui/src/components/sidebar";
import * as SbTw from "../../packages/ui/src/tailwind/sidebar";
import * as FabCss from "../../packages/ui/src/components/fab";
import * as FabTw from "../../packages/ui/src/tailwind/fab";
import * as PmCss from "../../packages/ui/src/components/push-menu";
import * as PmTw from "../../packages/ui/src/tailwind/push-menu";
import * as FmCss from "../../packages/ui/src/components/fold-menu";
import * as FmTw from "../../packages/ui/src/tailwind/fold-menu";
import * as MpCss from "../../packages/ui/src/components/morph-panel";
import * as MpTw from "../../packages/ui/src/tailwind/morph-panel";

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

describe.each([
  ["CSS", TdCss],
  ["Tailwind", TdTw],
])("TabDock kleuren (%s)", (_, M) => {
  it("geeft elk item zijn eigen kleur en wisselt het actieve item", () => {
    const onValueChange = vi.fn();
    render(
      <M.TabDock variant="expand" defaultValue="start" onValueChange={onValueChange} aria-label="Menu in kleur">
        <M.TabDockItem value="start" color="var(--blue)" icon={<span />}>
          Start
        </M.TabDockItem>
        <M.TabDockItem value="bewaard" color="var(--red)" icon={<span />}>
          Bewaard
        </M.TabDockItem>
      </M.TabDock>,
    );
    const bewaard = screen.getByRole("button", { name: "Bewaard" });
    expect(bewaard.style.getPropertyValue("--lui-tabdock-c")).toBe("var(--red)");
    fireEvent.click(bewaard);
    expect(onValueChange).toHaveBeenCalledWith("bewaard");
  });

  it("expand heeft geen schuivende indicator", () => {
    const { container } = render(
      <M.TabDock variant="expand" defaultValue="a" aria-label="Dock">
        <M.TabDockItem value="a" icon={<span />}>
          A
        </M.TabDockItem>
      </M.TabDock>,
    );
    expect(container.querySelector("[aria-hidden='true'][style*='--lui-tabdock-x'], .lui-tabdock-indicator")).toBeNull();
  });
});

describe.each([
  ["CSS", SbCss],
  ["Tailwind", SbTw],
])("Sidebar flyout (%s)", (_, M) => {
  const maak = () =>
    render(
      <M.SidebarGroup label="Kosten" flyout>
        <M.SidebarSubItem>Facturen</M.SidebarSubItem>
        <M.SidebarSubItem>Bonnetjes</M.SidebarSubItem>
      </M.SidebarGroup>,
    );

  it("toont de subitems pas in een paneel na een klik", () => {
    maak();
    const knop = screen.getByRole("button", { name: "Kosten" });
    expect(knop.getAttribute("aria-haspopup")).toBe("true");
    expect(screen.queryByText("Facturen")).toBeNull();
    fireEvent.click(knop);
    const paneel = screen.getByRole("group", { name: "Kosten" });
    expect(paneel.textContent).toContain("Facturen");
    expect(knop.getAttribute("aria-expanded")).toBe("true");
  });

  it("Escape sluit en geeft de focus terug", () => {
    maak();
    const knop = screen.getByRole("button", { name: "Kosten" });
    fireEvent.click(knop);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("group", { name: "Kosten" })).toBeNull();
    expect(document.activeElement).toBe(knop);
  });

  it("een keuze of een klik ernaast sluit het paneel", () => {
    maak();
    const knop = screen.getByRole("button", { name: "Kosten" });
    fireEvent.click(knop);
    fireEvent.click(screen.getByRole("button", { name: "Bonnetjes" }));
    expect(screen.queryByRole("group", { name: "Kosten" })).toBeNull();
    fireEvent.click(knop);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("group", { name: "Kosten" })).toBeNull();
  });
});

describe.each([
  ["CSS", FabCss],
  ["Tailwind", FabTw],
])("SpeedDial rij (%s)", (_, M) => {
  it("zet de acties naast elkaar met een volgnummer", () => {
    const { container } = render(
      <M.SpeedDial layout="row" position="static" label="Delen">
        <M.SpeedDialAction icon={<span />} label="Mail" />
        <M.SpeedDialAction icon={<span />} label="Link" />
      </M.SpeedDial>,
    );
    expect(container.firstElementChild!.getAttribute("data-layout")).toBe("row");
    fireEvent.click(screen.getByRole("button", { name: "Delen" }));
    const acties = screen.getAllByRole("menuitem");
    expect(acties.map((a) => a.style.getPropertyValue("--lui-sd-i"))).toEqual(["0", "1"]);
  });
});

describe.each([
  ["CSS", PmCss],
  ["Tailwind", PmTw],
])("PushMenu (%s)", (_, M) => {
  const Proef = () => {
    const [open, setOpen] = React.useState(false);
    return (
      <M.PushMenu open={open} onOpenChange={setOpen} label="Hoofdmenu" menu={<a href="#a">Projecten</a>}>
        <button type="button" onClick={() => setOpen(true)}>
          Open menu
        </button>
      </M.PushMenu>
    );
  };

  it("opent het menu en maakt de pagina onbereikbaar", async () => {
    render(<Proef />);
    expect(screen.queryByRole("navigation", { name: "Hoofdmenu" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Hoofdmenu" })).toBeTruthy();
    expect(screen.getByText("Open menu", { selector: "button" }).parentElement!.hasAttribute("inert")).toBe(true);
    await frame();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Menu sluiten");
  });

  it("sluit via de knop, Escape en een klik op de pagina", () => {
    render(<Proef />);
    const open = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(open);
    fireEvent.click(screen.getByRole("button", { name: "Menu sluiten" }));
    expect(screen.queryByRole("navigation")).toBeNull();
    fireEvent.click(open);
    fireEvent.keyDown(screen.getByText("Projecten"), { key: "Escape" });
    expect(screen.queryByRole("navigation")).toBeNull();
    fireEvent.click(open);
    fireEvent.click(open.parentElement!);
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(open.parentElement!.hasAttribute("inert")).toBe(false);
  });
});

describe.each([
  ["CSS", FmCss],
  ["Tailwind", FmTw],
])("FoldMenu (%s)", (_, M) => {
  const items = [
    { value: "werk", label: "Werk", color: "var(--violet)", meta: 4 },
    { value: "thuis", label: "Thuis" },
  ];

  it("vouwt open en meldt de keuze", () => {
    const onSelect = vi.fn();
    render(<M.FoldMenu label="Lijsten" items={items} value="werk" onSelect={onSelect} />);
    const knop = screen.getByRole("button", { name: "Lijsten" });
    expect(knop.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: /Thuis/ })).toBeNull();
    fireEvent.click(knop);
    expect(knop.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /Werk/ }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: /Werk/ }).textContent).toContain("4");
    fireEvent.click(screen.getByRole("button", { name: /Thuis/ }));
    expect(onSelect).toHaveBeenCalledWith("thuis");
  });
});

describe.each([
  ["CSS", MpCss],
  ["Tailwind", MpTw],
])("MorphPanel (%s)", (_, M) => {
  it("groeit uit tot een dialoog en Escape brengt de knop terug", async () => {
    render(
      <M.MorphPanel label="Nieuw" title="Wat maak je?">
        <button type="button">Document</button>
      </M.MorphPanel>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Nieuw" }));
    const dialoog = screen.getByRole("dialog", { name: "Wat maak je?" });
    await frame();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Document" }));
    fireEvent.keyDown(dialoog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await frame();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Nieuw" }));
  });

  it("het kruisje sluit ook", () => {
    render(
      <M.MorphPanel label="Nieuw" defaultOpen>
        <p>Inhoud</p>
      </M.MorphPanel>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sluiten" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
