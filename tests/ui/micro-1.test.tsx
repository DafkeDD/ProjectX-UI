/** Micro-interacties deel 1: NotificationBell, LiquidTabs, DynamicIsland, VelocitySlider, ReactionPicker. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as BellCss from "../../packages/ui/src/components/notification-bell";
import * as BellTw from "../../packages/ui/src/tailwind/notification-bell";
import * as TabsCss from "../../packages/ui/src/components/liquid-tabs";
import * as TabsTw from "../../packages/ui/src/tailwind/liquid-tabs";
import * as IslandCss from "../../packages/ui/src/components/dynamic-island";
import * as IslandTw from "../../packages/ui/src/tailwind/dynamic-island";
import * as SliderCss from "../../packages/ui/src/components/velocity-slider";
import * as SliderTw from "../../packages/ui/src/tailwind/velocity-slider";
import * as ReactCss from "../../packages/ui/src/components/reaction-picker";
import * as ReactTw from "../../packages/ui/src/tailwind/reaction-picker";

describe.each([
  ["CSS", BellCss],
  ["Tailwind", BellTw],
])("NotificationBell (%s)", (_, M) => {
  it("noemt het aantal en rinkelt alleen als het stijgt", () => {
    const { container, rerender } = render(<M.NotificationBell count={0} />);
    expect(screen.getByRole("button", { name: "Meldingen" })).toBeTruthy();
    expect(container.querySelector("[data-ring]")).toBeNull();
    rerender(<M.NotificationBell count={2} />);
    expect(screen.getByRole("button", { name: "Meldingen, 2 nieuw" })).toBeTruthy();
    expect(container.querySelector("[data-ring]")).not.toBeNull();
    expect(container.querySelector("[data-pop]")?.textContent).toBe("2");
    rerender(<M.NotificationBell count={150} />);
    expect(container.querySelector("[data-pop]")?.textContent).toBe("99+");
  });

  it("maat xs: data-size en een kleiner icoon", () => {
    const { container } = render(<M.NotificationBell size="xs" />);
    expect(screen.getByRole("button", { name: "Meldingen" }).getAttribute("data-size")).toBe("xs");
    expect(container.querySelector("svg")?.getAttribute("width")).toBe("15");
  });

  it("toont geen bolletje bij nul", () => {
    const { container } = render(<M.NotificationBell count={3} />);
    // Eerste weergave: geen gerinkel.
    expect(container.querySelector("[data-ring]")).toBeNull();
    expect(container.textContent).toBe("3");
  });
});

describe.each([
  ["CSS", TabsCss],
  ["Tailwind", TabsTw],
])("LiquidTabs (%s)", (_, M) => {
  it("is een tablist; klik en pijltoetsen kiezen een tab", () => {
    const kies = vi.fn();
    render(
      <M.LiquidTabs defaultValue="a" onValueChange={kies} aria-label="Menu">
        <M.LiquidTab value="a" label="Start" icon={<span />} />
        <M.LiquidTab value="b" label="Zoeken" icon={<span />} />
        <M.LiquidTab value="c" label="Profiel" icon={<span />} />
      </M.LiquidTabs>
    );
    expect(screen.getByRole("tablist", { name: "Menu" })).toBeTruthy();
    const start = screen.getByRole("tab", { name: "Start" });
    expect(start.getAttribute("aria-selected")).toBe("true");
    expect(start.tabIndex).toBe(0);
    expect(screen.getByRole("tab", { name: "Zoeken" }).tabIndex).toBe(-1);
    fireEvent.click(screen.getByRole("tab", { name: "Profiel" }));
    expect(kies).toHaveBeenLastCalledWith("c");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Profiel" }), { key: "ArrowRight" });
    expect(kies).toHaveBeenLastCalledWith("a");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Start" }));
    fireEvent.keyDown(start, { key: "End" });
    expect(kies).toHaveBeenLastCalledWith("c");
  });
});

describe.each([
  ["CSS", IslandCss],
  ["Tailwind", IslandTw],
])("DynamicIsland (%s)", (_, M) => {
  it("klapt open met een klik en dicht met Escape; de actie is ingeklapt inert", () => {
    const volgende = vi.fn();
    const { container } = render(
      <M.DynamicIsland title="Tides" subtitle="Nova" action={<button type="button" onClick={volgende}>Volgende</button>} />
    );
    const pil = screen.getByRole("button", { name: "Tides" });
    expect(pil.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".lui-island-action, [inert]")?.hasAttribute("inert")).toBe(true);
    fireEvent.click(pil);
    expect(pil.getAttribute("aria-expanded")).toBe("true");
    expect(container.firstElementChild?.getAttribute("data-state")).toBe("open");
    fireEvent.click(screen.getByRole("button", { name: "Volgende" }));
    expect(volgende).toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(pil.getAttribute("aria-expanded")).toBe("false");
  });

  it("een klik ernaast klapt hem in", () => {
    render(
      <div>
        <M.DynamicIsland title="Dusk" defaultExpanded />
        <button type="button">Buiten</button>
      </div>
    );
    fireEvent.mouseDown(screen.getByRole("button", { name: "Buiten" }));
    expect(screen.getByRole("button", { name: "Dusk" }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe.each([
  ["CSS", SliderCss],
  ["Tailwind", SliderTw],
])("VelocitySlider (%s)", (_, M) => {
  it("is een echte schuifregelaar; de iconen zetten min en max", () => {
    const zet = vi.fn();
    const { container } = render(<M.VelocitySlider defaultValue={54} onValueChange={zet} aria-label="Volume" />);
    const slider = screen.getByRole("slider", { name: "Volume" }) as HTMLInputElement;
    expect(slider.value).toBe("54");
    fireEvent.change(slider, { target: { value: "80" } });
    expect(zet).toHaveBeenLastCalledWith(80);
    expect(container.textContent).toContain("80");
    fireEvent.click(screen.getByRole("button", { name: "Volume: minimum" }));
    expect(zet).toHaveBeenLastCalledWith(0);
    fireEvent.click(screen.getByRole("button", { name: "Volume: maximum" }));
    expect(zet).toHaveBeenLastCalledWith(100);
  });

  it("het wolkje helt mee bij snel slepen en veert terug", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const { container } = render(<M.VelocitySlider defaultValue={10} startIcon={null} endIcon={null} />);
    const slider = screen.getByRole("slider");
    const wortel = container.firstElementChild as HTMLElement;
    fireEvent.change(slider, { target: { value: "20" } });
    vi.advanceTimersByTime(16);
    fireEvent.change(slider, { target: { value: "60" } });
    expect(wortel.style.getPropertyValue("--lui-vs-tilt")).not.toBe("0deg");
    // Na het terugveren staat het wolkje recht.
    act(() => void vi.advanceTimersByTime(200));
    expect(wortel.style.getPropertyValue("--lui-vs-tilt")).toBe("0deg");
    vi.useRealTimers();
  });
});

describe.each([
  ["CSS", ReactCss],
  ["Tailwind", ReactTw],
])("ReactionPicker (%s)", (_, M) => {
  it("opent de lade, een keuze wordt een chip en nog eens klikken neemt hem terug", () => {
    const zet = vi.fn();
    render(
      <M.ReactionPicker counts={{ "❤️": 2 }} onValueChange={zet}>
        Bericht
      </M.ReactionPicker>
    );
    const knop = screen.getByRole("button", { name: "Reactie toevoegen" });
    fireEvent.click(knop);
    expect(knop.getAttribute("aria-expanded")).toBe("true");
    const lade = screen.getByRole("group", { name: "Reactie toevoegen" });
    expect(document.activeElement).toBe(lade.querySelector("button"));
    fireEvent.click(screen.getByRole("button", { name: "🎉" }));
    expect(zet).toHaveBeenLastCalledWith(["🎉"]);
    expect(document.activeElement).toBe(knop);
    const chip = screen.getByRole("button", { name: "🎉 1" });
    expect(chip.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "❤️ 2" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(chip);
    expect(zet).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole("button", { name: "🎉 1" })).toBeNull();
  });

  it("Escape sluit de lade", () => {
    render(<M.ReactionPicker />);
    fireEvent.click(screen.getByRole("button", { name: "Reactie toevoegen" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("group")).toBeNull();
  });
});
