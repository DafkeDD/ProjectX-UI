/** Gauge: waarde, kleurverloop en knopje, in CSS en Tailwind. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Gauge } from "../../packages/ui/src/components/gauge";
import { Gauge as TwGauge } from "../../packages/ui/src/tailwind/gauge";

describe.each([
  ["CSS", Gauge],
  ["Tailwind", TwGauge],
])("Gauge (%s)", (_, G) => {
  it("is een meter met de juiste waarde", () => {
    render(<G value={72} label="Quota" />);
    const meter = screen.getByRole("meter", { name: "Quota" });
    expect(meter.getAttribute("aria-valuenow")).toBe("72");
  });

  it("zonder gradient en knob: één kleur, geen verloop, geen knopje", () => {
    const { container } = render(<G value={50} />);
    expect(container.querySelector("linearGradient")).toBeNull();
    expect(container.querySelector("circle")).toBeNull();
  });

  it("gradient=true kleurt de boog blauw → groen → amber", () => {
    const { container } = render(<G value={50} gradient />);
    const verloop = container.querySelector("linearGradient")!;
    const stops = [...verloop.querySelectorAll("stop")].map((s) => s.style.stopColor);
    expect(stops).toEqual(["var(--blue)", "var(--green)", "var(--amber)"]);
    const paden = container.querySelectorAll("path");
    expect(paden[1].getAttribute("stroke")).toBe(`url(#${verloop.id})`);
  });

  it("eigen kleuren en een knopje op het einde van de waarde", () => {
    const { container } = render(<G value={100} size={200} thickness={10} sweep={180} gradient={["var(--violet)", "var(--accent)"]} knob />);
    const knop = container.querySelector("circle")!;
    // sweep 180 van links naar rechts: 100% eindigt rechts op de middellijn.
    expect(Number(knop.getAttribute("cx"))).toBeCloseTo(195, 0);
    expect(Number(knop.getAttribute("cy"))).toBeCloseTo(100, 0);
    expect(knop.getAttribute("stroke")).toBe("var(--accent)");
  });
});
