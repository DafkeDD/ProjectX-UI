/** Video-reeks 13, deel C: LeavePlanner, RenderRing en PayCard. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as LpCss from "../../packages/ui/src/components/leave-planner";
import * as LpTw from "../../packages/ui/src/tailwind/leave-planner";
import * as RrCss from "../../packages/ui/src/components/render-ring";
import * as RrTw from "../../packages/ui/src/tailwind/render-ring";
import * as PcCss from "../../packages/ui/src/components/pay-card";
import * as PcTw from "../../packages/ui/src/tailwind/pay-card";

const FEEST = [
  { date: "2026-09-29", label: "Teamdag" },
  { date: "2026-09-30", label: "Studio dicht" },
  { date: "2026-10-01", label: "Studio dicht" },
];

describe("countLeave", () => {
  it("telt weekends en feestdagen niet als verlof", () => {
    expect(LpCss.countLeave({ start: "2026-09-24", end: "2026-10-03" }, FEEST)).toEqual({ away: 10, leave: 4 });
    expect(LpTw.countLeave({ start: "2026-10-03", end: "2026-09-24" }, FEEST)).toEqual({ away: 10, leave: 4 });
    expect(LpCss.countLeave({ start: "2026-09-26", end: "2026-09-27" })).toEqual({ away: 2, leave: 0 });
  });
});

describe.each([["CSS", LpCss], ["Tailwind", LpTw]])("LeavePlanner (%s)", (_, M) => {
  it("kiest een periode over twee maanden met het toetsenbord en boekt", async () => {
    const onRangeChange = vi.fn();
    const onBook = vi.fn();
    render(<M.LeavePlanner defaultMonth={new Date(2026, 8, 1)} months={2} holidays={FEEST} balance={14} onRangeChange={onRangeChange} onBook={onBook} />);
    expect(screen.getAllByRole("grid").length).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: /donderdag 24 september/ }), { detail: 0 });
    fireEvent.click(screen.getByRole("button", { name: /zaterdag 3 oktober/ }), { detail: 0 });
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: "2026-09-24", end: "2026-10-03" });
    expect(screen.getByText("10 dagen weg")).toBeTruthy();
    expect(screen.getByText("Nog 10 over dit jaar")).toBeTruthy();
    expect(screen.getByText(/voor 4 verlofdagen/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /dinsdag 29 september, Teamdag/ }).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Boeken" })); });
    expect(onBook).toHaveBeenCalledWith({ start: "2026-09-24", end: "2026-10-03" }, 4);
    expect(screen.getByRole("button", { name: /Geboekt/ })).toBeTruthy();
  });
  it("slepen met de muis kiest een periode en te veel dagen blokkeert boeken", () => {
    render(<M.LeavePlanner defaultMonth={new Date(2026, 8, 1)} balance={2} onBook={() => {}} />);
    fireEvent.pointerDown(screen.getByRole("button", { name: /maandag 7 september/ }), { button: 0 });
    fireEvent.pointerEnter(screen.getByRole("button", { name: /vrijdag 11 september/ }));
    fireEvent.pointerUp(window);
    expect(screen.getByText("5 dagen weg")).toBeTruthy();
    expect(screen.getByText("Meer dan je saldo")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Boeken" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Volgende maand" }));
    expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("oktober 2026");
  });
});

describe.each([["CSS", RrCss], ["Tailwind", RrTw]])("RenderRing (%s)", (_, M) => {
  it("toont percentage, pauze en de klaar-stand", () => {
    const onPausedChange = vi.fn();
    const onPlay = vi.fn();
    const { rerender } = render(<M.RenderRing title="Film" value={710} total={1440} fps={41.2} secondsLeft={7} onPausedChange={onPausedChange} />);
    const ring = screen.getByRole("progressbar", { name: "Film" });
    expect(ring.getAttribute("aria-valuenow")).toBe("49");
    expect(screen.getByText("7 s over")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pauzeren" }));
    expect(onPausedChange).toHaveBeenCalledWith(true);
    rerender(<M.RenderRing title="Film" value={1440} total={1440} onPlay={onPlay} doneInfo="4K HDR" />);
    expect(screen.getByText("4K HDR")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Pauzeren" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Film afspelen/ }));
    expect(onPlay).toHaveBeenCalled();
  });
});

describe.each([["CSS", PcCss], ["Tailwind", PcTw]])("PayCard (%s)", (_, M) => {
  it("herkent merk, formatteert en leest alleen de laatste 4 cijfers voor", () => {
    expect(M.detectCardBrand("4242")).toBe("visa");
    expect(M.detectCardBrand("5555 5555")).toBe("mastercard");
    expect(M.detectCardBrand("378282")).toBe("amex");
    expect(M.formatCardNumber("5555555555554444")).toBe("5555 5555 5555 4444");
    expect(M.formatCardNumber("378282246310005")).toBe("3782 822463 10005");
    const { rerender } = render(<M.PayCard number="5555555555554444" name="Zoya" />);
    const k = screen.getByRole("img");
    expect(k.getAttribute("aria-label")).toBe("mastercard, eindigt op 4444, Zoya");
    rerender(<M.PayCard number="5555555555554444" name="Zoya" status="approved" flipped />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("Goedgekeurd");
    expect(screen.getByRole("img").hasAttribute("data-flipped")).toBe(true);
  });
});
