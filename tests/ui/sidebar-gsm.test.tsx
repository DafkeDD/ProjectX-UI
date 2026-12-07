/** Sidebar op gsm en ingeklapt: menuknop zonder Topbar, Escape, focus, en inhoud die alleen breed past. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as CssShell from "../../packages/ui/src/components/app-shell";
import * as TwShell from "../../packages/ui/src/tailwind/app-shell";
import * as Css from "../../packages/ui/src/components/sidebar";
import * as Tw from "../../packages/ui/src/tailwind/sidebar";

/** Doet alsof het scherm smaller (gsm) of breder is dan 860px. */
function zetScherm(gsm: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: gsm && query.includes("860px"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => vi.unstubAllGlobals());

const wacht = () => act(() => new Promise((klaar) => requestAnimationFrame(() => klaar(undefined))));

describe.each([
  ["CSS", Css, CssShell],
  ["Tailwind", Tw, TwShell],
])("Sidebar op gsm (%s)", (_, S, Shell) => {
  const App = (props: { defaultCollapsed?: boolean }) => (
    <Shell.AppShell defaultCollapsed={props.defaultCollapsed}>
      <S.Sidebar aria-label="Zijbalk">
        <S.SidebarNav aria-label="Hoofdmenu">
          <S.SidebarItem>Dashboard</S.SidebarItem>
        </S.SidebarNav>
        <S.SidebarFooter>
          <S.SidebarExpandedOnly>
            <p>Tegoed € 10.750</p>
          </S.SidebarExpandedOnly>
        </S.SidebarFooter>
      </S.Sidebar>
      <main>
        <Shell.SidebarTrigger />
      </main>
    </Shell.AppShell>
  );

  it("SidebarTrigger opent het menu zonder Topbar; Escape sluit en geeft de focus terug", async () => {
    zetScherm(true);
    render(<App />);
    const menu = screen.getByRole("button", { name: "Menu openen" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    menu.focus();
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Menu sluiten" }));

    fireEvent.keyDown(document, { key: "Escape" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    await wacht();
    expect(document.activeElement).toBe(menu);
  });

  it("de sluitknop in de zijbalk sluit ook", () => {
    zetScherm(true);
    render(<App />);
    const menu = screen.getByRole("button", { name: "Menu openen" });
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: "Menu sluiten" }));
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("op gsm is de zijbalk nooit ingeklapt, ook al was hij dat op desktop", () => {
    zetScherm(true);
    render(<App defaultCollapsed />);
    expect(screen.getByRole("complementary", { name: "Zijbalk" }).hasAttribute("data-collapsed")).toBe(false);
    expect(screen.getByText("Tegoed € 10.750")).toBeTruthy();
  });

  it("SidebarExpandedOnly verdwijnt in de ingeklapte rail en komt terug bij uitklappen", () => {
    zetScherm(false);
    render(<App />);
    expect(screen.getByText("Tegoed € 10.750")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Zijbalk inklappen" }));
    expect(screen.queryByText("Tegoed € 10.750")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Zijbalk uitklappen" }));
    expect(screen.getByText("Tegoed € 10.750")).toBeTruthy();
  });
});
