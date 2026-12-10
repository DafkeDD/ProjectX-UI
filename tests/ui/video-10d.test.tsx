/** Video-reeks 10, deel D: nieuwe InView-animaties, StackCards, ShrinkHeader en ScrollSnap. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as IvCss from "../../packages/ui/src/components/in-view";
import * as IvTw from "../../packages/ui/src/tailwind/in-view";
import * as ScCss from "../../packages/ui/src/components/stack-cards";
import * as ScTw from "../../packages/ui/src/tailwind/stack-cards";
import * as ShCss from "../../packages/ui/src/components/shrink-header";
import * as ShTw from "../../packages/ui/src/tailwind/shrink-header";
import * as SnCss from "../../packages/ui/src/components/scroll-snap";
import * as SnTw from "../../packages/ui/src/tailwind/scroll-snap";

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

describe.each([
  ["CSS", IvCss],
  ["Tailwind", IvTw],
])("InView nieuwe animaties (%s)", (_, M) => {
  it.each(["blur", "zoom", "tilt", "mask"] as const)("%s toont de inhoud zodra ze in beeld is", (animation) => {
    // Een waarnemer die meteen meldt dat het element in beeld staat.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private cb: IntersectionObserverCallback) {}
        observe() {
          this.cb([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        }
        disconnect() {}
      },
    );
    render(
      <M.InView animation={animation} data-testid="iv">
        <p>Hallo</p>
      </M.InView>,
    );
    expect(screen.getByTestId("iv").hasAttribute("data-visible")).toBe(true);
    expect(screen.getByText("Hallo")).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it("geeft elke animatie een eigen beginstand", () => {
    const { container } = render(
      <>
        <M.InView animation="blur" disabled />
        <M.InView animation="mask" disabled />
      </>,
    );
    const [blur, mask] = Array.from(container.children) as HTMLElement[];
    expect(blur.className).not.toBe(mask.className);
    expect(blur.hasAttribute("data-visible")).toBe(false);
  });
});

describe.each([
  ["CSS", ScCss],
  ["Tailwind", ScTw],
])("StackCards (%s)", (_, M) => {
  it("pakt elk kind in met zijn volgnummer en de plakhoogte", () => {
    const { container } = render(
      <M.StackCards top={20} offset={10}>
        <article>Een</article>
        <article>Twee</article>
        <article>Drie</article>
      </M.StackCards>,
    );
    const lijst = container.firstElementChild as HTMLElement;
    expect(lijst.style.getPropertyValue("--lui-stackcards-top")).toBe("20px");
    const items = Array.from(lijst.children) as HTMLElement[];
    expect(items).toHaveLength(3);
    expect(items.map((i) => i.style.getPropertyValue("--lui-stackcards-i"))).toEqual(["0", "1", "2"]);
    expect(items[1].textContent).toBe("Twee");
  });

  it("laat een kaart krimpen als er een andere op landt", async () => {
    const { container } = render(
      <M.StackCards offset={10} shrink={0.1}>
        <article>Een</article>
        <article>Twee</article>
      </M.StackCards>,
    );
    const [een, twee] = Array.from((container.firstElementChild as HTMLElement).children) as HTMLElement[];
    // In jsdom staan alle randen op 0: de tweede kaart ligt dus op de eerste.
    expect(een.style.getPropertyValue("--lui-stackcards-s")).toBe("0.9");
    expect(een.hasAttribute("data-covered")).toBe(true);
    expect(twee.style.getPropertyValue("--lui-stackcards-s")).toBe("1");
    vi.spyOn(twee, "getBoundingClientRect").mockReturnValue({ top: 300 } as DOMRect);
    fireEvent.scroll(document);
    await frame();
    expect(een.style.getPropertyValue("--lui-stackcards-s")).toBe("1");
    expect(een.hasAttribute("data-covered")).toBe(false);
  });
});

describe.each([
  ["CSS", ShCss],
  ["Tailwind", ShTw],
])("ShrinkHeader (%s)", (_, M) => {
  it("krimpt als het paneel voorbij de drempel scrolt", async () => {
    const onShrinkChange = vi.fn();
    const Proef = () => {
      const paneel = React.useRef<HTMLDivElement>(null);
      return (
        <div ref={paneel} data-testid="paneel">
          <M.ShrinkHeader title="Berichten" eyebrow="Vandaag" target={paneel} threshold={30} onShrinkChange={onShrinkChange} actions={<button type="button">Nieuw</button>} />
        </div>
      );
    };
    render(<Proef />);
    const kop = screen.getByRole("banner");
    expect(screen.getByRole("heading", { name: "Berichten" })).toBeTruthy();
    expect(kop.hasAttribute("data-shrunk")).toBe(false);
    const paneel = screen.getByTestId("paneel");
    paneel.scrollTop = 80;
    fireEvent.scroll(paneel);
    await frame();
    expect(kop.hasAttribute("data-shrunk")).toBe(true);
    expect(onShrinkChange).toHaveBeenLastCalledWith(true);
    paneel.scrollTop = 0;
    fireEvent.scroll(paneel);
    await frame();
    expect(kop.hasAttribute("data-shrunk")).toBe(false);
  });
});

describe.each([
  ["CSS", SnCss],
  ["Tailwind", SnTw],
])("ScrollSnap (%s)", (_, M) => {
  it("toont een bolletje per sectie en springt bij een klik", () => {
    const onIndexChange = vi.fn();
    render(
      <M.ScrollSnap onIndexChange={onIndexChange} dotLabel="Stap {n}">
        <div>Plan</div>
        <div>Bouw</div>
        <div>Lever</div>
      </M.ScrollSnap>,
    );
    const bolletjes = screen.getAllByRole("button", { name: /Stap/ });
    expect(bolletjes).toHaveLength(3);
    expect(bolletjes[0].getAttribute("aria-current")).toBe("true");
    const baan = screen.getByText("Plan").parentElement!.parentElement!;
    baan.scrollTo = vi.fn();
    fireEvent.click(screen.getByRole("button", { name: "Stap 3" }));
    expect(baan.scrollTo).toHaveBeenCalled();
    expect(onIndexChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole("button", { name: "Stap 3" }).getAttribute("aria-current")).toBe("true");
  });

  it("volgt het scrollen", async () => {
    render(
      <M.ScrollSnap>
        <div>Een</div>
        <div>Twee</div>
      </M.ScrollSnap>,
    );
    const baan = screen.getByText("Een").parentElement!.parentElement!;
    Object.defineProperty(baan, "clientHeight", { value: 300 });
    baan.scrollTop = 300;
    fireEvent.scroll(baan);
    await frame();
    expect(screen.getByRole("button", { name: "Sectie 2" }).getAttribute("aria-current")).toBe("true");
  });
});
