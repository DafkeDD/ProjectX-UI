/** Video-reeks 13, deel A: Equalizer, CardFlip, FloatField, PlayPause, ViewToggle en TinyLoader. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as EqCss from "../../packages/ui/src/components/equalizer";
import * as EqTw from "../../packages/ui/src/tailwind/equalizer";
import * as CfCss from "../../packages/ui/src/components/card-flip";
import * as CfTw from "../../packages/ui/src/tailwind/card-flip";
import * as FfCss from "../../packages/ui/src/components/float-field";
import * as FfTw from "../../packages/ui/src/tailwind/float-field";
import * as PpCss from "../../packages/ui/src/components/play-pause";
import * as PpTw from "../../packages/ui/src/tailwind/play-pause";
import * as VtCss from "../../packages/ui/src/components/view-toggle";
import * as VtTw from "../../packages/ui/src/tailwind/view-toggle";
import * as TlCss from "../../packages/ui/src/components/tiny-loader";
import * as TlTw from "../../packages/ui/src/tailwind/tiny-loader";

describe.each([["CSS", EqCss], ["Tailwind", EqTw]])("Equalizer (%s)", (_, M) => {
  it("toont het aantal balkjes en een label dat meewisselt", () => {
    const { rerender } = render(<M.Equalizer bars={7} />);
    const eq = screen.getByRole("img", { name: "Geluid speelt" });
    expect(eq.querySelectorAll("i").length).toBe(7);
    rerender(<M.Equalizer bars={20} playing={false} />);
    expect(screen.getByRole("img", { name: "Gepauzeerd" }).querySelectorAll("i").length).toBe(9);
  });
});

describe.each([["CSS", CfCss], ["Tailwind", CfTw]])("CardFlip (%s)", (_, M) => {
  it("draait om met klik en toetsenbord en verbergt de andere kant", () => {
    const onFlippedChange = vi.fn();
    render(<M.CardFlip front="Voor" back="Achter" onFlippedChange={onFlippedChange} />);
    const kaart = screen.getByRole("button", { name: "Kaart omdraaien" });
    expect(kaart.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByText("Achter").getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(kaart);
    expect(onFlippedChange).toHaveBeenLastCalledWith(true);
    expect(kaart.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Voor").getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Achter").getAttribute("aria-hidden")).toBeNull();
    fireEvent.keyDown(kaart, { key: "Enter" });
    expect(kaart.getAttribute("aria-pressed")).toBe("false");
  });
  it("hover draait bij muis erover en terug", () => {
    const { container } = render(<M.CardFlip trigger="hover" front="Voor" back="Achter" />);
    const kaart = container.firstElementChild as HTMLElement;
    expect(kaart.getAttribute("role")).toBeNull();
    fireEvent.mouseEnter(kaart);
    expect(kaart.hasAttribute("data-flipped")).toBe(true);
    fireEvent.mouseLeave(kaart);
    expect(kaart.hasAttribute("data-flipped")).toBe(false);
  });
});

describe.each([["CSS", FfCss], ["Tailwind", FfTw]])("FloatField (%s)", (_, M) => {
  it("koppelt label, uitleg en fout aan het veld", () => {
    render(<M.FloatField label="Naam" error="Verplicht" />);
    const veld = screen.getByLabelText("Naam");
    expect(veld.getAttribute("placeholder")).toBe(" ");
    expect(veld.getAttribute("aria-invalid")).toBe("true");
    const id = veld.getAttribute("aria-describedby")!;
    expect(document.getElementById(id)!.textContent).toBe("Verplicht");
    fireEvent.change(veld, { target: { value: "Dafke" } });
    expect((veld as HTMLInputElement).value).toBe("Dafke");
  });
});

describe.each([["CSS", PpCss], ["Tailwind", PpTw]])("PlayPause (%s)", (_, M) => {
  it("wisselt tussen afspelen en pauzeren", () => {
    const onPlayingChange = vi.fn();
    render(<M.PlayPause onPlayingChange={onPlayingChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Afspelen" }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Pauzeren" }));
    expect(onPlayingChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Afspelen" })).toBeTruthy();
  });
});

describe.each([["CSS", VtCss], ["Tailwind", VtTw]])("ViewToggle (%s)", (_, M) => {
  it("gaat van raster naar lijst en terug", () => {
    const onValueChange = vi.fn();
    render(<M.ViewToggle onValueChange={onValueChange} />);
    const knop = screen.getByRole("button", { name: "Toon als lijst" });
    expect(knop.getAttribute("data-view")).toBe("grid");
    fireEvent.click(knop);
    expect(onValueChange).toHaveBeenLastCalledWith("list");
    expect(screen.getByRole("button", { name: "Toon als raster" }).getAttribute("data-view")).toBe("list");
  });
});

describe.each([["CSS", TlCss], ["Tailwind", TlTw]])("TinyLoader (%s)", (_, M) => {
  it("heeft 37 varianten in 5 groepen", () => {
    expect(M.TINY_LOADER_VARIANTS.length).toBe(37);
    const alle = Object.values(M.TINY_LOADER_GROUPS).flat();
    expect(new Set(alle).size).toBe(37);
    expect([...alle].sort()).toEqual([...M.TINY_LOADER_VARIANTS].sort());
  });
  it("rendert elke variant als status met de juiste grootte", () => {
    for (const v of M.TINY_LOADER_VARIANTS) {
      const { unmount } = render(<M.TinyLoader variant={v} size={30} label={`L-${v}`} />);
      const el = screen.getByRole("status", { name: `L-${v}` });
      expect(el.getAttribute("data-v")).toBe(v);
      expect(el.style.getPropertyValue("--lui-tiny-s")).toBe("30px");
      expect(el.children.length).toBeGreaterThan(0);
      unmount();
    }
  });
});
