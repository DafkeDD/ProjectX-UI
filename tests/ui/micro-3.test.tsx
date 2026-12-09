/** Micro-interacties deel 3: TiltCard, LongPressMenu, BatteryCharge, StreakCounter. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as TiltCss from "../../packages/ui/src/components/tilt-card";
import * as TiltTw from "../../packages/ui/src/tailwind/tilt-card";
import * as LpmCss from "../../packages/ui/src/components/long-press-menu";
import * as LpmTw from "../../packages/ui/src/tailwind/long-press-menu";
import * as BatCss from "../../packages/ui/src/components/battery-charge";
import * as BatTw from "../../packages/ui/src/tailwind/battery-charge";
import * as StreakCss from "../../packages/ui/src/components/streak-counter";
import * as StreakTw from "../../packages/ui/src/tailwind/streak-counter";

describe.each([
  ["CSS", TiltCss],
  ["Tailwind", TiltTw],
])("TiltCard (%s)", (_, M) => {
  it("kantelt naar de muis en veert terug", () => {
    render(<M.TiltCard max={10}>kaart</M.TiltCard>);
    const kaart = screen.getByText("kaart");
    kaart.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON() {} });
    fireEvent.pointerMove(kaart, { clientX: 100, clientY: 0 });
    expect(kaart.style.getPropertyValue("--lui-tilt-y")).toBe("10deg");
    expect(kaart.style.getPropertyValue("--lui-tilt-x")).toBe("10deg");
    fireEvent.pointerLeave(kaart);
    expect(kaart.style.getPropertyValue("--lui-tilt-y")).toBe("0deg");
  });
});

describe.each([
  ["CSS", LpmCss],
  ["Tailwind", LpmTw],
])("LongPressMenu (%s)", (_, M) => {
  const items = (onSelect: () => void) => [
    { label: "Vastzetten", onSelect },
    { label: "Delen" },
  ];

  it("opent na vasthouden; een korte klik is gewoon een klik", () => {
    vi.useFakeTimers();
    try {
      const onPress = vi.fn();
      render(<M.LongPressMenu label="Foto" items={items(() => {})} onPress={onPress}>x</M.LongPressMenu>);
      const tegel = screen.getByRole("button", { name: "Foto" });
      fireEvent.pointerDown(tegel);
      act(() => vi.advanceTimersByTime(100));
      fireEvent.pointerUp(tegel);
      fireEvent.click(tegel, { detail: 1 });
      expect(onPress).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("menu")).toBeNull();
      fireEvent.pointerDown(tegel);
      act(() => vi.advanceTimersByTime(500));
      expect(screen.getByRole("menu", { name: "Foto" })).toBeTruthy();
      fireEvent.pointerUp(tegel);
      fireEvent.click(tegel, { detail: 1 });
      expect(onPress).toHaveBeenCalledTimes(1);
      expect(tegel.getAttribute("aria-expanded")).toBe("true");
    } finally {
      vi.useRealTimers();
    }
  });

  it("werkt met het toetsenbord", () => {
    const onSelect = vi.fn();
    render(<M.LongPressMenu label="Foto" items={items(onSelect)}>x</M.LongPressMenu>);
    const tegel = screen.getByRole("button", { name: "Foto" });
    fireEvent.click(tegel, { detail: 0 });
    const eerste = screen.getByRole("menuitem", { name: "Vastzetten" });
    expect(document.activeElement).toBe(eerste);
    fireEvent.keyDown(eerste, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Delen" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(tegel);
    fireEvent.keyDown(tegel, { key: "ContextMenu" });
    fireEvent.click(screen.getByRole("menuitem", { name: "Vastzetten" }));
    expect(onSelect).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe.each([
  ["CSS", BatCss],
  ["Tailwind", BatTw],
])("BatteryCharge (%s)", (_, M) => {
  it("noemt de lading en kleurt volgens het niveau", () => {
    const { rerender } = render(<M.BatteryCharge value={12} />);
    const bat = screen.getByRole("img", { name: "Batterij 12%" });
    expect(bat.getAttribute("data-level")).toBe("low");
    rerender(<M.BatteryCharge value={140} charging />);
    expect(screen.getByRole("img", { name: "Batterij 100%, aan het laden" }).getAttribute("data-level")).toBe("full");
    expect(bat.style.getPropertyValue("--lui-battery-p")).toBe("100%");
  });
});

describe.each([
  ["CSS", StreakCss],
  ["Tailwind", StreakTw],
])("StreakCounter (%s)", (_, M) => {
  it("toont het aantal, de bolletjes en springt bij een nieuwe dag", () => {
    const { container, rerender } = render(<M.StreakCounter count={3} />);
    expect(screen.getByRole("img", { name: "3 dagen op rij" })).toBeTruthy();
    expect(container.querySelectorAll("i[data-on]").length).toBe(3);
    expect(container.querySelector("[data-pop]")).toBeNull();
    rerender(<M.StreakCounter count={4} />);
    expect(container.querySelectorAll("[data-pop]").length).toBe(2);
    rerender(<M.StreakCounter count={0} />);
    expect(screen.getByRole("img").hasAttribute("data-active")).toBe(false);
  });
});
