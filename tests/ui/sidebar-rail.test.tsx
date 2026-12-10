/** Sidebar: rail met tooltips, zoekveld, doorklikpaneel, schakelaar en gebruiker. */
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
])("Sidebar-rail (%s)", (_, S, Shell) => {
  const Rail = (props: { onNight?: (on: boolean) => void; defaultCollapsed?: boolean; tooltipTone?: "default" | "accent" }) => (
    <Shell.AppShell defaultCollapsed={props.defaultCollapsed}>
      <S.Sidebar collapsePlacement="top" aria-label="Zijbalk" tooltipTone={props.tooltipTone}>
        <S.SidebarSearch placeholder="Zoek tools" shortcut="⌘K" />
        <S.SidebarNav aria-label="Hoofdmenu">
          <S.SidebarItem badge={12}>Activiteit</S.SidebarItem>
          <S.SidebarItem dot>Planning</S.SidebarItem>
          <S.SidebarItem panel={{ title: "Berichten", subtitle: "3 ongelezen", content: <p>Clara: klaar</p> }}>Berichten</S.SidebarItem>
        </S.SidebarNav>
        <S.SidebarFooter>
          <S.SidebarSwitch label="Nachtmodus" onCheckedChange={props.onNight} />
          <S.SidebarUser avatar={<span>DP</span>} name="Dana" detail="@dana" />
        </S.SidebarFooter>
      </S.Sidebar>
    </Shell.AppShell>
  );

  it("de inklapknop staat bovenaan en zegt of de rail open is", () => {
    render(<Rail />);
    const knop = screen.getByRole("button", { name: "Zijbalk inklappen" });
    expect(knop.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(knop);
    expect(screen.getByRole("button", { name: "Zijbalk uitklappen" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("complementary", { name: "Zijbalk" }).hasAttribute("data-collapsed")).toBe(true);
  });

  it("ingeklapt wordt het zoekveld een knop en krijgt een item een tooltip", async () => {
    render(<Rail defaultCollapsed />);
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Zoek tools" })).toBeTruthy();
    fireEvent.focus(screen.getByRole("button", { name: /Activiteit/ }));
    expect((await screen.findByRole("tooltip")).textContent).toBe("Activiteit");
  });

  it("tooltipTone=accent: de tooltip van een ingeklapt item in de accentkleur", async () => {
    render(<Rail defaultCollapsed tooltipTone="accent" />);
    fireEvent.focus(screen.getByRole("button", { name: /Activiteit/ }));
    expect((await screen.findByRole("tooltip")).getAttribute("data-tone")).toBe("accent");
  });

  it("open: zoekveld met sneltoets, geen tooltip", () => {
    render(<Rail />);
    expect(screen.getByRole("searchbox", { name: "Zoek tools" })).toBeTruthy();
    expect(screen.getByText("⌘K")).toBeTruthy();
    fireEvent.focus(screen.getByRole("button", { name: /Activiteit/ }));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("een item met panel schuift een doorklikpaneel in, met terugknop", () => {
    render(<Rail />);
    const item = screen.getByRole("button", { name: "Berichten" });
    expect(item.getAttribute("aria-haspopup")).toBe("true");
    fireEvent.click(item);
    expect(screen.getByText("Clara: klaar")).toBeTruthy();
    expect(screen.getByText("3 ongelezen")).toBeTruthy();
    const terug = screen.getByRole("button", { name: "Terug" });
    expect(document.activeElement).toBe(terug);
    fireEvent.click(terug);
    expect(screen.queryByText("Clara: klaar")).toBeNull();
  });

  it("SidebarSwitch is een schakelaar met aria-checked", () => {
    const onNight = vi.fn();
    render(<Rail onNight={onNight} />);
    const schakelaar = screen.getByRole("switch", { name: "Nachtmodus" });
    expect(schakelaar.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(schakelaar);
    expect(schakelaar.getAttribute("aria-checked")).toBe("true");
    expect(onNight).toHaveBeenCalledWith(true);
  });

  it("SidebarUser toont naam en detail", () => {
    render(<Rail />);
    expect(screen.getByRole("button", { name: /Dana/ }).textContent).toContain("@dana");
  });
});
