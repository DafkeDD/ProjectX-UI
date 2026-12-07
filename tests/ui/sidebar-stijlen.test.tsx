/** Sidebar-stijlen: mobileMode (overlay/push/reveal), compact en expandOnHover. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as CssShell from "../../packages/ui/src/components/app-shell";
import * as TwShell from "../../packages/ui/src/tailwind/app-shell";
import * as Css from "../../packages/ui/src/components/sidebar";
import * as Tw from "../../packages/ui/src/tailwind/sidebar";

function zetScherm(gsm: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: gsm && query.includes("860px"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe.each([
  ["CSS", Css, CssShell],
  ["Tailwind", Tw, TwShell],
])("Sidebar-stijlen (%s)", (_, S, Shell) => {
  const App = ({ klik = () => {}, ...props }: Partial<CssShell.AppShellProps> & { klik?: () => void }) => (
    <Shell.AppShell {...props}>
      <S.Sidebar aria-label="Zijbalk">
        <S.SidebarNav aria-label="Hoofdmenu">
          <S.SidebarItem>Dashboard</S.SidebarItem>
        </S.SidebarNav>
      </S.Sidebar>
      <Shell.AppMain>
        <Shell.SidebarTrigger />
        <button type="button" onClick={klik}>Opslaan</button>
      </Shell.AppMain>
    </Shell.AppShell>
  );

  it.each(["push", "reveal"] as const)("mobileMode=%s: een klik op de pagina sluit het menu en doet zelf niets", (mode) => {
    zetScherm(true);
    const klik = vi.fn();
    const { container } = render(<App mobileMode={mode} klik={klik} />);
    expect(container.firstElementChild?.getAttribute("data-mobile-mode")).toBe(mode);
    const menu = screen.getByRole("button", { name: "Menu openen" });
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(klik).not.toHaveBeenCalled();
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    // Dicht werkt de pagina weer gewoon.
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(klik).toHaveBeenCalledTimes(1);
  });

  it("een bestemming kiezen sluit het menu op gsm; een doorklikpaneel niet", () => {
    zetScherm(true);
    render(
      <Shell.AppShell>
        <S.Sidebar aria-label="Zijbalk">
          <S.SidebarItem>Dashboard</S.SidebarItem>
          <S.SidebarItem panel={{ title: "Berichten", content: <p>Leeg</p> }}>Berichten</S.SidebarItem>
          <S.SidebarGroup label="Projecten" defaultOpen>
            <S.SidebarSubItem>Reels</S.SidebarSubItem>
          </S.SidebarGroup>
        </S.Sidebar>
        <Shell.SidebarTrigger />
      </Shell.AppShell>
    );
    const menu = screen.getByRole("button", { name: "Menu openen" });
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: /Berichten/ }));
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Terug" }));
    fireEvent.click(screen.getByRole("button", { name: /Dashboard/ }));
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: "Reels" }));
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("op desktop sluit een klik niets (er is geen uitschuifmenu)", () => {
    zetScherm(false);
    const klik = vi.fn();
    render(
      <Shell.AppShell>
        <S.Sidebar aria-label="Zijbalk">
          <S.SidebarItem onClick={klik}>Dashboard</S.SidebarItem>
        </S.Sidebar>
      </Shell.AppShell>
    );
    fireEvent.click(screen.getByRole("button", { name: /Dashboard/ }));
    expect(klik).toHaveBeenCalledTimes(1);
  });

  it("overlay (standaard) laat klikken in de pagina door; de laag erachter sluit", () => {
    zetScherm(true);
    const klik = vi.fn();
    render(<App klik={klik} />);
    const menu = screen.getByRole("button", { name: "Menu openen" });
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(klik).toHaveBeenCalledTimes(1);
  });

  it("compact toont de gsm-weergave op een breed scherm: nooit een ingeklapte rail", () => {
    zetScherm(false);
    const { container } = render(<App compact defaultCollapsed />);
    expect(container.firstElementChild?.hasAttribute("data-compact")).toBe(true);
    expect(screen.getByRole("complementary", { name: "Zijbalk" }).hasAttribute("data-collapsed")).toBe(false);
  });

  it("expandOnHover klapt de rail open bij hover en dicht bij weggaan", () => {
    zetScherm(false);
    vi.useFakeTimers();
    render(
      <Shell.AppShell defaultCollapsed>
        <S.Sidebar aria-label="Zijbalk" expandOnHover>
          <S.SidebarNav aria-label="Hoofdmenu">
            <S.SidebarItem>Dashboard</S.SidebarItem>
          </S.SidebarNav>
        </S.Sidebar>
        <button type="button">Buiten</button>
      </Shell.AppShell>
    );
    const zijbalk = screen.getByRole("complementary", { name: "Zijbalk" });
    expect(zijbalk.hasAttribute("data-collapsed")).toBe(true);
    fireEvent.mouseEnter(zijbalk);
    act(() => void vi.advanceTimersByTime(200));
    expect(zijbalk.hasAttribute("data-collapsed")).toBe(false);
    expect(zijbalk.hasAttribute("data-peek")).toBe(true);
    expect(screen.getByRole("button", { name: "Zijbalk vastzetten" })).toBeTruthy();
    fireEvent.mouseLeave(zijbalk);
    expect(zijbalk.hasAttribute("data-collapsed")).toBe(true);
    expect(zijbalk.hasAttribute("data-peek")).toBe(false);
  });

  it("Vastzetten tijdens het openkijken houdt de rail open", () => {
    zetScherm(false);
    vi.useFakeTimers();
    render(
      <Shell.AppShell defaultCollapsed>
        <S.Sidebar aria-label="Zijbalk" expandOnHover>
          <S.SidebarItem>Dashboard</S.SidebarItem>
        </S.Sidebar>
      </Shell.AppShell>
    );
    const zijbalk = screen.getByRole("complementary", { name: "Zijbalk" });
    fireEvent.mouseEnter(zijbalk);
    act(() => void vi.advanceTimersByTime(200));
    fireEvent.click(screen.getByRole("button", { name: "Zijbalk vastzetten" }));
    fireEvent.mouseLeave(zijbalk);
    expect(zijbalk.hasAttribute("data-collapsed")).toBe(false);
    expect(zijbalk.hasAttribute("data-peek")).toBe(false);
    expect(screen.getByRole("button", { name: "Zijbalk inklappen" })).toBeTruthy();
  });

  it("expandOnHover zonder ingeklapte rail doet niets", () => {
    zetScherm(false);
    vi.useFakeTimers();
    render(
      <Shell.AppShell>
        <S.Sidebar aria-label="Zijbalk" expandOnHover>
          <S.SidebarItem>Dashboard</S.SidebarItem>
        </S.Sidebar>
      </Shell.AppShell>
    );
    const zijbalk = screen.getByRole("complementary", { name: "Zijbalk" });
    fireEvent.mouseEnter(zijbalk);
    act(() => void vi.advanceTimersByTime(200));
    expect(zijbalk.hasAttribute("data-peek")).toBe(false);
  });

  it("expandOnHover opent ook met de toetsenbordfocus en sluit als de focus weggaat", () => {
    zetScherm(false);
    render(
      <Shell.AppShell defaultCollapsed>
        <S.Sidebar aria-label="Zijbalk" expandOnHover>
          <S.SidebarItem>Dashboard</S.SidebarItem>
        </S.Sidebar>
        <button type="button">Buiten</button>
      </Shell.AppShell>
    );
    const zijbalk = screen.getByRole("complementary", { name: "Zijbalk" });
    const item = screen.getByRole("button", { name: /Dashboard/ });
    act(() => item.focus());
    expect(zijbalk.hasAttribute("data-peek")).toBe(true);
    act(() => screen.getByRole("button", { name: "Buiten" }).focus());
    expect(zijbalk.hasAttribute("data-peek")).toBe(false);
  });
});
