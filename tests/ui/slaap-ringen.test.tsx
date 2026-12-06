/** SleepChart en ActivityRings, in CSS en Tailwind. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import * as SleepCss from "../../packages/ui/src/components/sleep-chart";
import * as SleepTw from "../../packages/ui/src/tailwind/sleep-chart";
import * as RingCss from "../../packages/ui/src/components/activity-rings";
import * as RingTw from "../../packages/ui/src/tailwind/activity-rings";

const NACHT: SleepCss.SleepSegment[] = [
  { stage: "awake", minutes: 10 },
  { stage: "light", minutes: 60 },
  { stage: "deep", minutes: 90 },
  { stage: "rem", minutes: 40 },
  { stage: "light", minutes: 100 },
];

describe("formatSleepDuration", () => {
  it("schrijft uren en minuten", () => {
    expect(SleepCss.formatSleepDuration(452)).toBe("7u 32m");
    expect(SleepCss.formatSleepDuration(120)).toBe("2u");
    expect(SleepCss.formatSleepDuration(18)).toBe("18m");
  });
});

describe.each([
  ["CSS", SleepCss],
  ["Tailwind", SleepTw],
])("SleepChart (%s)", (_, S) => {
  it("vat de nacht samen voor schermlezers en toont tegels per fase", () => {
    const { container } = render(<S.SleepChart segments={NACHT} start="23:30" />);
    const grafiek = screen.getByRole("img");
    expect(grafiek.getAttribute("aria-label")).toBe(
      "4u 50m geslapen, 23:30 tot 04:30. Wakker 10m, REM 40m, Licht 2u 40m, Diep 1u 30m."
    );
    expect(container.querySelectorAll("[title]")).toHaveLength(5);
    expect(screen.getByText("2u 40m")).toBeTruthy();
    expect(screen.getByText("53%")).toBeTruthy();
    // Uurmarkeringen 00 tot 04.
    expect(screen.getByText("00")).toBeTruthy();
    expect(screen.getByText("04")).toBeTruthy();
  });

  it("zet blokken op de juiste plek en kan zonder tegels", () => {
    const { container } = render(<S.SleepChart segments={NACHT} start="23:30" summary={false} labels={{ deep: "Deep" }} />);
    const diep = container.querySelector<HTMLElement>('[title^="Deep"]')!;
    expect(diep.style.left).toBe(`${(70 / 300) * 100}%`);
    expect(diep.getAttribute("title")).toBe("Deep · 00:40–02:10 · 1u 30m");
    expect(container.querySelector("dl")).toBeNull();
  });
});

describe.each([
  ["CSS", RingCss],
  ["Tailwind", RingTw],
])("ActivityRings (%s)", (_, R) => {
  const ringen: RingCss.ActivityRing[] = [
    { label: "Bewegen", value: 434, goal: 500, unit: "kcal" },
    { label: "Sporten", value: 45, goal: 30, unit: "min" },
    { label: "Stappen", value: 7412, goal: 10000 },
  ];

  it("tekent een ring per doel en een tweede ronde boven het doel", () => {
    const { container } = render(<R.ActivityRings rings={ringen} />);
    // 3 sporen + 3 balken + 1 extra ronde.
    expect(container.querySelectorAll("circle")).toHaveLength(7);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("7.412")).toBeTruthy();
  });

  it("zonder legende staan de waarden als verborgen tekst", () => {
    render(<R.ActivityRings rings={ringen.slice(0, 1)} legend={false}><b>87%</b></R.ActivityRings>);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByText("Bewegen: 434 van 500 kcal")).toBeTruthy();
    expect(screen.getByText("87%")).toBeTruthy();
  });
});
