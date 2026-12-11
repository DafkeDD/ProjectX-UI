/** Video-reeks 11, deel A: drie extra FxButton-effecten en PinPad. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as FxCss from "../../packages/ui/src/components/fx-button";
import * as FxTw from "../../packages/ui/src/tailwind/fx-button";
import * as PpCss from "../../packages/ui/src/components/pin-pad";
import * as PpTw from "../../packages/ui/src/tailwind/pin-pad";

describe.each([
  ["CSS", FxCss],
  ["Tailwind", FxTw],
])("FxButton liquid, dash en burst (%s)", (_, M) => {
  it("liquid heeft een vulling die verborgen is voor schermlezers", () => {
    render(<M.FxButton effect="liquid">Uploaden</M.FxButton>);
    const knop = screen.getByRole("button", { name: "Uploaden" });
    expect(knop.querySelectorAll("[aria-hidden='true'] > span")).toHaveLength(1);
  });

  it("dash tekent een gestreepte rand", () => {
    render(<M.FxButton effect="dash">Elektrisch</M.FxButton>);
    expect(screen.getByRole("button", { name: "Elektrisch" }).querySelector("svg rect")).toBeTruthy();
  });

  it("burst zet aan beide kanten drie streepjes", () => {
    render(<M.FxButton effect="burst">Leuk</M.FxButton>);
    const knop = screen.getByRole("button", { name: "Leuk" });
    expect(knop.querySelectorAll("[data-kant] i")).toHaveLength(6);
  });
});

describe.each([
  ["CSS", PpCss],
  ["Tailwind", PpTw],
])("PinPad (%s)", (_, M) => {
  it("vult de bolletjes en ontgrendelt bij de juiste code", async () => {
    const onComplete = vi.fn((code: string) => code === "2580");
    const { container } = render(<M.PinPad title="Pincode" onComplete={onComplete} />);
    for (const c of ["2", "5", "8"]) fireEvent.click(screen.getByRole("button", { name: c }));
    expect(screen.getByRole("status").textContent).toContain("3 van 4");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "0" })));
    expect(onComplete).toHaveBeenCalledWith("2580");
    expect((container.firstElementChild as HTMLElement).getAttribute("data-state")).toBe("success");
    expect(screen.getByRole("status").textContent).toContain("Ontgrendeld");
  });

  it("een foute code schudt en wist daarna", async () => {
    vi.useFakeTimers();
    const { container } = render(<M.PinPad onComplete={() => false} />);
    const pad = container.firstElementChild as HTMLElement;
    for (const c of ["1", "1", "1"]) fireEvent.keyDown(pad, { key: c });
    fireEvent.keyDown(pad, { key: "Backspace" });
    expect(screen.getByRole("status").textContent).toContain("2 van 4");
    fireEvent.keyDown(pad, { key: "1" });
    await act(async () => void fireEvent.keyDown(pad, { key: "1" }));
    expect(pad.getAttribute("data-state")).toBe("error");
    expect(screen.getByRole("status").textContent).toContain("Foute code");
    act(() => void vi.advanceTimersByTime(500));
    expect(pad.getAttribute("data-state")).toBe("idle");
    expect(screen.getByRole("status").textContent).toContain("0 van 4");
    vi.useRealTimers();
  });

  it("de wisknop haalt het laatste cijfer weg", () => {
    const onChange = vi.fn();
    render(<M.PinPad onChange={onChange} length={6} />);
    fireEvent.click(screen.getByRole("button", { name: "7" }));
    fireEvent.click(screen.getByRole("button", { name: "Wissen" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByRole("status").textContent).toContain("0 van 6");
  });
});
