/** Video-reeks 10, deel A: zes effen FxButton-effecten, EvasiveButton en ProgressButton. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as FxCss from "../../packages/ui/src/components/fx-button";
import * as FxTw from "../../packages/ui/src/tailwind/fx-button";
import * as EvCss from "../../packages/ui/src/components/evasive-button";
import * as EvTw from "../../packages/ui/src/tailwind/evasive-button";
import * as PbCss from "../../packages/ui/src/components/progress-button";
import * as PbTw from "../../packages/ui/src/tailwind/progress-button";

const golven = (knop: HTMLElement) => Array.from(knop.querySelectorAll<HTMLElement>("span[aria-hidden='true']")).filter((s) => s.style.width);

describe.each([
  ["CSS", FxCss],
  ["Tailwind", FxTw],
])("FxButton effen effecten (%s)", (_, M) => {
  it.each(["ripple", "glow", "slide", "press", "float", "border"] as const)("%s toont label en icoon", (effect) => {
    render(<M.FxButton effect={effect}>Klik</M.FxButton>);
    const knop = screen.getByRole("button", { name: "Klik" });
    expect(knop.querySelector("svg")).toBeTruthy();
  });

  it("ripple laat bij elke klik een kring uitdijen en ruimt hem op", () => {
    vi.useFakeTimers();
    const onPointerDown = vi.fn();
    render(
      <M.FxButton effect="ripple" onPointerDown={onPointerDown}>
        Afspelen
      </M.FxButton>,
    );
    const knop = screen.getByRole("button", { name: "Afspelen" });
    fireEvent.pointerDown(knop, { clientX: 10, clientY: 10 });
    act(() => void vi.advanceTimersByTime(300));
    fireEvent.pointerDown(knop, { clientX: 20, clientY: 10 });
    expect(onPointerDown).toHaveBeenCalledTimes(2);
    expect(golven(knop)).toHaveLength(2);
    act(() => void vi.advanceTimersByTime(400));
    expect(golven(knop)).toHaveLength(1);
    act(() => void vi.advanceTimersByTime(400));
    expect(golven(knop)).toHaveLength(0);
    vi.useRealTimers();
  });

  it("andere effecten maken geen rimpels", () => {
    render(<M.FxButton effect="press">Download</M.FxButton>);
    const knop = screen.getByRole("button", { name: "Download" });
    fireEvent.pointerDown(knop);
    expect(golven(knop)).toHaveLength(0);
  });
});

describe.each([
  ["CSS", EvCss],
  ["Tailwind", EvTw],
])("EvasiveButton (%s)", (_, M) => {
  it("blokkeert de klik zolang het formulier niet klopt", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <M.EvasiveButton ready={false} hint="Vul beide velden in" onClick={onClick}>
        Aanmelden
      </M.EvasiveButton>,
    );
    const knop = screen.getByRole("button", { name: "Aanmelden" });
    expect(knop.getAttribute("aria-disabled")).toBe("true");
    expect(knop.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.getElementById(knop.getAttribute("aria-describedby")!)!.textContent).toBe("Vul beide velden in");
    fireEvent.click(knop);
    expect(onClick).not.toHaveBeenCalled();

    rerender(
      <M.EvasiveButton ready hint="Klik maar" onClick={onClick}>
        Aanmelden
      </M.EvasiveButton>,
    );
    expect(knop.hasAttribute("aria-disabled")).toBe(false);
    fireEvent.click(knop);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("wijkt uit voor de muis, maar niet als hij klaar is", () => {
    const { rerender } = render(<M.EvasiveButton ready={false}>Aanmelden</M.EvasiveButton>);
    const knop = screen.getByRole("button", { name: "Aanmelden" });
    knop.getBoundingClientRect = () => ({ left: 100, top: 100, width: 100, height: 40, right: 200, bottom: 140, x: 100, y: 100, toJSON() {} }) as DOMRect;
    fireEvent.pointerMove(window, { clientX: 130, clientY: 120, pointerType: "mouse" });
    expect(knop.style.transform).not.toBe("translate(0px, 0px)");
    rerender(<M.EvasiveButton ready>Aanmelden</M.EvasiveButton>);
    expect(knop.style.transform).toBe("translate(0px, 0px)");
  });
});

describe.each([
  ["CSS", PbCss],
  ["Tailwind", PbTw],
])("ProgressButton (%s)", (_, M) => {
  it("toont rust, voortgang en klaar", () => {
    const { rerender } = render(<M.ProgressButton state="idle" />);
    expect(screen.getByRole("button", { name: "Uploaden" })).toBeTruthy();
    rerender(<M.ProgressButton state="busy" progress={0.4} />);
    const knop = screen.getByRole("button", { name: "Bezig met uploaden" });
    expect(knop.getAttribute("aria-busy")).toBe("true");
    expect(knop.style.getPropertyValue("--lui-pbtn-p")).toBe("0.4");
    expect(screen.getByText("40%")).toBeTruthy();
    rerender(<M.ProgressButton state="done" progress={0.4} labels={{ done: "Klaar" }} />);
    expect(screen.getByRole("button", { name: "Klaar" }).style.getPropertyValue("--lui-pbtn-p")).toBe("1");
  });

  it("tile heeft een toegankelijke naam en ring een cirkel tijdens het werk", () => {
    const { container, rerender } = render(<M.ProgressButton variant="tile" state="idle" caption="klaar" />);
    expect(screen.getByRole("button", { name: "Uploaden" }).getAttribute("aria-describedby")).toBeTruthy();
    rerender(<M.ProgressButton variant="ring" state="busy" />);
    expect(container.querySelectorAll("circle")).toHaveLength(2);
    expect(screen.getByRole("button").hasAttribute("data-indeterminate")).toBe(true);
  });
});
