/** Tour: het kaartje blijft altijd binnen het scherm, en het kruisje heeft een eigen naam (in beide stijlen). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Tour as CssTour, type TourStep } from "../../packages/ui/src/components/tour";
import { Tour as TwTour } from "../../packages/ui/src/tailwind/tour";

const SCHERM = { width: 1000, height: 800 };
const KAART = 200;
const RAND = 12;

/** Het uitgelichte element, met een vaste plaats op het scherm (jsdom kent geen layout). */
function doel(vak: { top: number; left: number; width: number; height: number }) {
  const el = document.createElement("div");
  el.id = "doel";
  el.scrollIntoView = () => {};
  el.getBoundingClientRect = () => new DOMRect(vak.left, vak.top, vak.width, vak.height);
  document.body.append(el);
}

describe.each([
  ["css", CssTour],
  ["tailwind", TwTour],
])("Tour (%s)", (_stijl, Tour) => {
  const voor = { width: window.innerWidth, height: window.innerHeight };
  const scherm = (width: number, height: number) => Object.assign(window, { innerWidth: width, innerHeight: height });

  beforeEach(() => {
    scherm(SCHERM.width, SCHERM.height);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(KAART);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.getElementById("doel")?.remove();
    scherm(voor.width, voor.height);
  });

  function kaartje(side?: TourStep["side"]) {
    const { unmount } = render(<Tour open onOpenChange={() => {}} steps={[{ target: "#doel", title: "Stap", content: "Uitleg", side, padding: 0 }]} />);
    const { top, left, width, transform } = screen.getByRole("dialog").style;
    expect(transform).toBe("");
    unmount();
    document.getElementById("doel")?.remove();
    return { top: parseFloat(top), left: parseFloat(left), width: parseFloat(width) };
  }

  it("het kruisje heet Sluiten, of wat je met closeLabel meegeeft", () => {
    const stappen = [{ title: "Stap", content: "Uitleg" }];
    const { rerender } = render(<Tour open onOpenChange={() => {}} steps={stappen} />);
    expect(screen.getByRole("button", { name: "Sluiten" })).toBeTruthy();
    rerender(<Tour open onOpenChange={() => {}} steps={stappen} closeLabel="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sluiten" })).toBeNull();
  });

  it("staat onder het element, en erboven als het daar niet past", () => {
    doel({ top: 100, left: 400, width: 200, height: 50 });
    expect(kaartje()).toEqual({ top: 150 + RAND, left: 340, width: 320 });
    doel({ top: 700, left: 400, width: 200, height: 50 });
    expect(kaartje().top).toBe(700 - RAND - KAART);
  });

  it("volgt de voorkeurskant als daar plaats is", () => {
    doel({ top: 300, left: 400, width: 200, height: 100 });
    expect(kaartje("top").top).toBe(300 - RAND - KAART);
    doel({ top: 300, left: 400, width: 200, height: 100 });
    expect(kaartje("right")).toEqual({ top: 250, left: 600 + RAND, width: 320 });
    doel({ top: 300, left: 400, width: 200, height: 100 });
    expect(kaartje("left").left).toBe(400 - RAND - 320);
  });

  it("naast een schermhoog element als daar plaats is", () => {
    doel({ top: 10, left: 0, width: 260, height: 780 });
    expect(kaartje()).toEqual({ top: 300, left: 260 + RAND, width: 320 });
  });

  it("over een element dat heel het scherm vult, volledig in beeld", () => {
    doel({ top: -200, left: 0, width: 1000, height: 1400 });
    const { top, left } = kaartje();
    expect(top).toBe(SCHERM.height - KAART - RAND);
    expect(left).toBe(340);
  });

  it("op een smal scherm niet breder dan het scherm", () => {
    scherm(300, 600);
    doel({ top: 100, left: 20, width: 100, height: 50 });
    expect(kaartje()).toMatchObject({ left: RAND, width: 300 - 2 * RAND });
  });
});
