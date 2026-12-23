/** Video-reeks 12, deel A: SwipeDeck en FanCarousel. */
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as SdCss from "../../packages/ui/src/components/swipe-deck";
import * as SdTw from "../../packages/ui/src/tailwind/swipe-deck";
import * as FcCss from "../../packages/ui/src/components/fan-carousel";
import * as FcTw from "../../packages/ui/src/tailwind/fan-carousel";

const KAARTEN = ["Een", "Twee", "Drie", "Vier"].map((label) => ({ id: label, label, content: <p>Inhoud {label}</p> }));

// Met reduced motion wisselt alles meteen; zo testen we de logica zonder animatieklok.
let oud: typeof window.matchMedia;
beforeEach(() => {
  oud = window.matchMedia;
  window.matchMedia = ((q: string) => ({ matches: q.includes("reduce"), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = oud;
});

describe.each([
  ["CSS", SdCss],
  ["Tailwind", SdTw],
])("SwipeDeck (%s)", (_, M) => {
  it("toont drie kaarten, alleen de bovenste is bereikbaar", () => {
    render(<M.SwipeDeck cards={KAARTEN} />);
    expect(screen.getByText("Inhoud Een")).toBeTruthy();
    expect(screen.getByText("Inhoud Drie")).toBeTruthy();
    expect(screen.queryByText("Inhoud Vier")).toBeNull();
    expect(screen.getByText("Inhoud Twee").closest("[aria-hidden]")).toBeTruthy();
    expect(screen.getByText("01 / 04")).toBeTruthy();
  });

  it("knoppen en pijltjes bladeren rond", () => {
    const onIndexChange = vi.fn();
    render(<M.SwipeDeck cards={KAARTEN} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Volgende kaart" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("02 / 04")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("region", { name: "Kaartenstapel" }), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("region", { name: "Kaartenstapel" }), { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByText("Vier, 4 / 4")).toBeTruthy();
  });

  it("wegslepen voorbij de drempel legt de kaart achteraan", () => {
    const onIndexChange = vi.fn();
    render(<M.SwipeDeck cards={KAARTEN} onIndexChange={onIndexChange} threshold={50} />);
    const kaart = screen.getByText("Inhoud Een").parentElement as HTMLElement;
    fireEvent.pointerDown(kaart, { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(kaart, { pointerId: 1, clientX: 30, clientY: 100 });
    fireEvent.pointerUp(kaart, { pointerId: 1, clientX: 30, clientY: 100 });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it("te kort slepen veert terug zonder te wisselen", () => {
    const onIndexChange = vi.fn();
    render(<M.SwipeDeck cards={KAARTEN} onIndexChange={onIndexChange} threshold={200} />);
    const kaart = screen.getByText("Inhoud Een").parentElement as HTMLElement;
    fireEvent.pointerDown(kaart, { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(kaart, { pointerId: 1, clientX: 90, clientY: 100 });
    fireEvent.pointerUp(kaart, { pointerId: 1, clientX: 90, clientY: 100 });
    expect(onIndexChange).not.toHaveBeenCalled();
    expect(kaart.style.transform).toBe("translate(0px, 0px) rotate(0deg)");
  });
});

describe.each([
  ["CSS", FcCss],
  ["Tailwind", FcTw],
])("FanCarousel (%s)", (_, M) => {
  it("alleen de actieve kaart is niet inert", () => {
    render(<M.FanCarousel cards={KAARTEN} defaultIndex={1} />);
    expect(screen.getByText("Inhoud Twee").closest("[inert]")).toBeNull();
    expect(screen.getByText("Inhoud Een").closest("[inert]")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Twee" }).getAttribute("aria-selected")).toBe("true");
  });

  it("klik op een kaart opzij, bolletjes en pijltjes wisselen", () => {
    const onIndexChange = vi.fn();
    render(<M.FanCarousel cards={KAARTEN} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Toon Twee", hidden: true }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("tab", { name: "Vier" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(3);
    fireEvent.keyDown(screen.getByRole("region", { name: "Kaartenwaaier" }), { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(screen.getByRole("region", { name: "Kaartenwaaier" }), { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });

  it("vegen wisselt naar de volgende kaart", () => {
    const onIndexChange = vi.fn();
    const { container } = render(<M.FanCarousel cards={KAARTEN} onIndexChange={onIndexChange} />);
    const podium = container.querySelector("[role=region] > div") as HTMLElement;
    fireEvent.pointerDown(podium, { button: 0, pointerId: 1, clientX: 200 });
    fireEvent.pointerUp(podium, { pointerId: 1, clientX: 120 });
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });
});
