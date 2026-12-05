/** Sidebar: groepen met subitems, accordion en het zwevende paneel. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as CssShell from "../../packages/ui/src/components/app-shell";
import * as TwShell from "../../packages/ui/src/tailwind/app-shell";
import * as Css from "../../packages/ui/src/components/sidebar";
import * as Tw from "../../packages/ui/src/tailwind/sidebar";

describe.each([
  ["CSS", Css, CssShell],
  ["Tailwind", Tw, TwShell],
])("Sidebar met groepen (%s)", (_, S, Shell) => {
  const Menu = (props: { accordion?: boolean; onOpenChange?: (open: boolean) => void }) => (
    <Shell.AppShell>
      <S.Sidebar variant="floating" aria-label="Zijbalk">
        <S.SidebarNav accordion={props.accordion} aria-label="Hoofdmenu">
          <S.SidebarGroup label="Producten" defaultOpen onOpenChange={props.onOpenChange}>
            <S.SidebarSubItem active>Catalogus</S.SidebarSubItem>
            <S.SidebarSubItem>Voorraad</S.SidebarSubItem>
          </S.SidebarGroup>
          <S.SidebarGroup label="Planning">
            <S.SidebarSubItem>Vandaag</S.SidebarSubItem>
          </S.SidebarGroup>
        </S.SidebarNav>
      </S.Sidebar>
    </Shell.AppShell>
  );
  const groep = (naam: string) => screen.getByRole("button", { name: naam });

  it("klapt open en dicht met aria-expanded en een gekoppeld paneel", () => {
    const onOpenChange = vi.fn();
    render(<Menu onOpenChange={onOpenChange} />);
    expect(groep("Producten").getAttribute("aria-expanded")).toBe("true");
    expect(groep("Planning").getAttribute("aria-expanded")).toBe("false");
    const paneel = document.getElementById(groep("Producten").getAttribute("aria-controls")!)!;
    expect(paneel.textContent).toContain("Catalogus");
    fireEvent.click(groep("Producten"));
    expect(groep("Producten").getAttribute("aria-expanded")).toBe("false");
    expect(paneel.getAttribute("aria-hidden")).toBe("true");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("zonder accordion blijven meerdere groepen open", () => {
    render(<Menu />);
    fireEvent.click(groep("Planning"));
    expect(groep("Producten").getAttribute("aria-expanded")).toBe("true");
    expect(groep("Planning").getAttribute("aria-expanded")).toBe("true");
  });

  it("met accordion sluit een andere groep openen de vorige", () => {
    render(<Menu accordion />);
    fireEvent.click(groep("Planning"));
    expect(groep("Planning").getAttribute("aria-expanded")).toBe("true");
    expect(groep("Producten").getAttribute("aria-expanded")).toBe("false");
    // Alles dichtklappen laat defaultOpen niet terugkomen.
    fireEvent.click(groep("Planning"));
    expect(groep("Producten").getAttribute("aria-expanded")).toBe("false");
    expect(groep("Planning").getAttribute("aria-expanded")).toBe("false");
  });

  it("markeert het actieve subitem en het zwevende paneel", () => {
    render(<Menu />);
    expect(screen.getByRole("button", { name: "Catalogus" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Voorraad" }).hasAttribute("aria-current")).toBe(false);
    expect(screen.getByRole("complementary", { name: "Zijbalk" }).getAttribute("data-variant")).toBe("floating");
  });
});
