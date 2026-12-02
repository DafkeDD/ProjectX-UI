/** GlassPanel, IconRail, FeatureTile, FloatingTabBar en PageTransition, in CSS en Tailwind. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as CssGlass from "../../packages/ui/src/components/glass";
import * as TwGlass from "../../packages/ui/src/tailwind/glass";
import * as CssRail from "../../packages/ui/src/components/icon-rail";
import * as TwRail from "../../packages/ui/src/tailwind/icon-rail";
import * as CssTile from "../../packages/ui/src/components/feature-tile";
import * as TwTile from "../../packages/ui/src/tailwind/feature-tile";
import * as CssTab from "../../packages/ui/src/components/floating-tab-bar";
import * as TwTab from "../../packages/ui/src/tailwind/floating-tab-bar";
import * as CssPage from "../../packages/ui/src/components/page-transition";
import * as TwPage from "../../packages/ui/src/tailwind/page-transition";

const VARIANTEN = [
  ["CSS", { ...CssGlass, ...CssRail, ...CssTile, ...CssTab, ...CssPage }],
  ["Tailwind", { ...TwGlass, ...TwRail, ...TwTile, ...TwTab, ...TwPage }],
] as const;

type Alles = typeof CssGlass & typeof CssRail & typeof CssTile & typeof CssTab & typeof CssPage;

describe.each(VARIANTEN)("Glass-bouwstenen (%s)", (_, M) => {
  const { GlassPanel, IconRail, IconRailItem, IconRailSeparator, FeatureTile, FloatingTabBar, FloatingTabBarItem, PageTransition } = M as Alles;

  it("GlassPanel zet de vervaging als variabele en geeft props door", () => {
    render(<GlassPanel blur={30} data-testid="glas">Inhoud</GlassPanel>);
    const glas = screen.getByTestId("glas");
    expect(glas.style.getPropertyValue("--lui-glass-blur")).toBe("30px");
    expect(glas.textContent).toBe("Inhoud");
  });

  it("IconRail: navigatie met benoemde knoppen, badge in de naam en aria-current op het actieve item", () => {
    const onKlik = vi.fn();
    render(
      <IconRail aria-label="Hoofdmenu">
        <IconRailItem label="Start" icon={<span>S</span>} active />
        <IconRailItem label="Meldingen" icon={<span>M</span>} badge={4} onClick={onKlik} />
        <IconRailSeparator />
        <IconRailItem label="Leeg" icon={<span>L</span>} badge={0} />
        <IconRailItem label="Rapporten" icon={<span>R</span>} href="/rapporten" />
      </IconRail>
    );
    const nav = screen.getByRole("navigation", { name: "Hoofdmenu" });
    expect(nav).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Meldingen (4)" }));
    expect(onKlik).toHaveBeenCalledTimes(1);
    // Een badge 0 telt niet.
    expect(screen.getByRole("button", { name: "Leeg" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Rapporten" }).getAttribute("href")).toBe("/rapporten");
    expect(screen.getByRole("separator")).toBeTruthy();
  });

  it("IconRail toont het label als tooltip bij focus", async () => {
    render(
      <IconRail>
        <IconRailItem label="Agenda" icon={<span>A</span>} />
      </IconRail>
    );
    fireEvent.focus(screen.getByRole("button", { name: "Agenda" }));
    expect(await screen.findByRole("tooltip")).toBeTruthy();
  });

  it("FeatureTile: schakelaar met de titel als naam, aan = gekleurd, uit = neutraal", () => {
    const onChange = vi.fn();
    render(<FeatureTile title="E-mailreeksen" tone="green" defaultChecked onCheckedChange={onChange} footer="85% afgeleverd" />);
    const groep = screen.getByRole("group", { name: "E-mailreeksen" });
    const schakelaar = screen.getByRole("switch", { name: "E-mailreeksen" });
    expect(groep.getAttribute("data-state")).toBe("on");
    fireEvent.click(schakelaar);
    expect(onChange).toHaveBeenCalledWith(false);
    expect(groep.getAttribute("data-state")).toBe("off");
    expect(schakelaar.getAttribute("aria-checked")).toBe("false");
  });

  it("FeatureTile zonder checked heeft geen schakelaar, met toggle wel", () => {
    const { rerender } = render(<FeatureTile title="Info" />);
    expect(screen.queryByRole("switch")).toBeNull();
    rerender(<FeatureTile title="Info" toggle />);
    expect(screen.getByRole("switch", { name: "Info" })).toBeTruthy();
  });

  it("FloatingTabBar: klik en pijltjes, actieve tab met aria-current", () => {
    const onValueChange = vi.fn();
    render(
      <FloatingTabBar defaultValue="a" onValueChange={onValueChange} aria-label="Secties" action={<button type="button">Nieuw</button>}>
        <FloatingTabBarItem value="a">Overzicht</FloatingTabBarItem>
        <FloatingTabBarItem value="b">Pijplijn</FloatingTabBarItem>
        <FloatingTabBarItem value="c">Taken</FloatingTabBarItem>
      </FloatingTabBar>
    );
    expect(screen.getByRole("navigation", { name: "Secties" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Overzicht" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Taken" }));
    expect(onValueChange).toHaveBeenCalledWith("c");
    expect(screen.getByRole("button", { name: "Taken" }).getAttribute("aria-current")).toBe("page");
    const taken = screen.getByRole("button", { name: "Taken" });
    taken.focus();
    fireEvent.keyDown(taken, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Overzicht" }));
    expect(screen.getByRole("button", { name: "Nieuw" })).toBeTruthy();
  });

  it("PageTransition: een nieuwe pageKey zet een nieuw element neer (de animatie start opnieuw)", () => {
    const { container, rerender } = render(<PageTransition pageKey="team">Team</PageTransition>);
    const eerste = container.firstElementChild;
    rerender(<PageTransition pageKey="team">Team</PageTransition>);
    expect(container.firstElementChild).toBe(eerste);
    rerender(<PageTransition pageKey="facturen">Facturen</PageTransition>);
    expect(container.firstElementChild).not.toBe(eerste);
    expect(container.firstElementChild!.getAttribute("data-page")).toBe("facturen");
  });
});
