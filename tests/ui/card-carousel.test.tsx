/** CardCarousel en GradientCard: bediening, toegankelijkheid en de Fold/Dust-opbouw, in CSS en Tailwind. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/card-carousel";
import * as Tw from "../../packages/ui/src/tailwind/card-carousel";

const { cardOffset, FOLD_STROKEN } = Css;

describe("cardOffset", () => {
  it("zonder loop is het gewoon het verschil", () => {
    expect(cardOffset(0, 2, 4, false)).toBe(-2);
    expect(cardOffset(3, 0, 4, false)).toBe(3);
  });
  it("met loop neemt hij de kortste weg rond", () => {
    expect(cardOffset(3, 0, 4, true)).toBe(-1);
    expect(cardOffset(0, 3, 4, true)).toBe(1);
    expect(cardOffset(2, 0, 5, true)).toBe(2);
    expect(cardOffset(3, 0, 5, true)).toBe(-2);
  });
});

const NAMEN = ["Koffie", "Surf", "Hartslag", "Weer"];

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
] as const)("CardCarousel (%s)", (_, M) => {
  const { CardCarousel, CardCarouselItem, GradientCard } = M as typeof Css;

  function Demo(props: Partial<Css.CardCarouselProps>) {
    return (
      <CardCarousel aria-label="Metingen" {...props}>
        {NAMEN.map((naam) => (
          <CardCarouselItem key={naam}>
            <GradientCard label={naam} value="1" />
          </CardCarouselItem>
        ))}
      </CardCarousel>
    );
  }

  const actief = () => screen.getAllByRole("group").map((g) => g.textContent?.replace("1", ""));
  const zichtbaar = () => screen.getAllByRole("group").map((g) => g.getAttribute("aria-label"));

  it("is een regio met een label en toont alleen de actieve kaart aan hulptechnologie", () => {
    render(<Demo defaultIndex={1} />);
    expect(screen.getByRole("region", { name: "Metingen" })).toBeTruthy();
    // Alleen de actieve kaart is niet verborgen.
    expect(zichtbaar()).toEqual(["Kaart 2 van 4"]);
    expect(actief()).toEqual(["Surf"]);
    const alle = screen.getAllByRole("group", { hidden: true });
    expect(alle).toHaveLength(4);
    expect(alle[0].hasAttribute("inert")).toBe(true);
  });

  it("knoppen, stippen en pijltjestoetsen wisselen van kaart", () => {
    const onIndexChange = vi.fn();
    render(<Demo onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Volgende kaart" }));
    expect(actief()).toEqual(["Surf"]);
    fireEvent.click(screen.getByRole("button", { name: "Kaart 4 van 4" }));
    expect(actief()).toEqual(["Weer"]);
    expect(screen.getByRole("button", { name: "Kaart 4 van 4" }).getAttribute("aria-current")).toBe("true");
    fireEvent.keyDown(screen.getByRole("region"), { key: "ArrowRight" });
    expect(actief()).toEqual(["Koffie"]); // loop: na de laatste terug naar de eerste
    fireEvent.keyDown(screen.getByRole("region"), { key: "ArrowLeft" });
    expect(actief()).toEqual(["Weer"]);
    expect(onIndexChange.mock.calls.map((c) => c[0])).toEqual([1, 3, 0, 3]);
  });

  it("een klik op een buurkaart maakt die actief", () => {
    const { container } = render(<Demo />);
    const slides = container.querySelectorAll<HTMLElement>("[data-lui-cc-slide]");
    fireEvent.click(slides[1]);
    expect(actief()).toEqual(["Surf"]);
  });

  it("vegen wisselt van kaart, een kleine beweging niet", () => {
    const { container } = render(<Demo />);
    const podium = container.querySelector<HTMLElement>("[data-lui-cc-slide]")!.parentElement!;
    fireEvent.pointerDown(podium, { clientX: 300, clientY: 100 });
    fireEvent.pointerUp(podium, { clientX: 290, clientY: 100 });
    expect(actief()).toEqual(["Koffie"]);
    fireEvent.pointerDown(podium, { clientX: 300, clientY: 100 });
    fireEvent.pointerUp(podium, { clientX: 200, clientY: 105 });
    expect(actief()).toEqual(["Surf"]);
  });

  it("zonder loop is de vorige-knop op de eerste kaart uitgeschakeld", () => {
    render(<Demo loop={false} />);
    expect((screen.getByRole("button", { name: "Vorige kaart" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Volgende kaart" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("gecontroleerd: index komt van buiten", () => {
    const onIndexChange = vi.fn();
    const { rerender } = render(<Demo index={2} onIndexChange={onIndexChange} />);
    expect(actief()).toEqual(["Hartslag"]);
    fireEvent.click(screen.getByRole("button", { name: "Volgende kaart" }));
    expect(onIndexChange).toHaveBeenCalledWith(3);
    expect(actief()).toEqual(["Hartslag"]);
    rerender(<Demo index={3} onIndexChange={onIndexChange} />);
    expect(actief()).toEqual(["Weer"]);
  });

  it("Fold deelt elke kaart op in verborgen stroken", () => {
    const { container } = render(<Demo effect="fold" />);
    const slide = container.querySelector("[data-lui-cc-slide]")!;
    const stroken = slide.querySelector('[aria-hidden="true"][inert]')!;
    expect(stroken.children).toHaveLength(FOLD_STROKEN);
    expect((stroken.children[3] as HTMLElement).style.getPropertyValue("--lui-cc-s")).toBe("3");
    // Alleen de echte kaart (eerste kind) is zichtbaar voor hulptechnologie.
    expect(slide.firstElementChild!.hasAttribute("aria-hidden")).toBe(false);
    expect(slide.firstElementChild!.textContent).toBe("Koffie1");
  });

  it("Dust zet een verborgen canvas neer en werkt ook zonder canvas-ondersteuning", () => {
    const { container } = render(<Demo effect="dust" />);
    const canvas = container.querySelector("canvas")!;
    expect(canvas.getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Volgende kaart" }));
    expect(actief()).toEqual(["Surf"]);
  });

  it("GradientCard toont titel, waarde en eenheid met de gekozen kleur", () => {
    const { container } = render(<GradientCard tone="amber" label="Koffie" sublabel="Batch 27" value="212" unit="°C" footer="Eerste kraak" />);
    expect(container.textContent).toBe("KoffieBatch 27212°CEerste kraak");
    expect(container.firstElementChild!.getAttribute("data-tone")).toBe("amber");
  });
});
