/** TabDock: zwevende onderbalk met schuivende aanduiding en opgetilde middenknop. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/tab-dock";
import * as Tw from "../../packages/ui/src/tailwind/tab-dock";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("TabDock (%s)", (_, T) => {
  const Balk = (props: { variant?: Css.TabDockVariant; onChange?: (v: string) => void; onMaken?: () => void }) => (
    <T.TabDock variant={props.variant} defaultValue="home" onValueChange={props.onChange} aria-label="Menu">
      <T.TabDockItem value="home" icon={<span />}>Start</T.TabDockItem>
      <T.TabDockAction label="Maken" onClick={props.onMaken}>+</T.TabDockAction>
      <T.TabDockItem value="profiel" icon={<span />} badge={3}>Profiel</T.TabDockItem>
    </T.TabDock>
  );

  it("klikken kiest een item; het actieve item heeft aria-current", () => {
    const onChange = vi.fn();
    render(<Balk onChange={onChange} />);
    expect(screen.getByRole("button", { name: /Start/ }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: /Profiel/ }));
    expect(onChange).toHaveBeenCalledWith("profiel");
    expect(screen.getByRole("button", { name: /Profiel/ }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: /Start/ }).getAttribute("aria-current")).toBeNull();
  });

  it("de middenknop is geen tab: hij heeft een eigen label en verandert de keuze niet", () => {
    const onMaken = vi.fn();
    render(<Balk onMaken={onMaken} />);
    fireEvent.click(screen.getByRole("button", { name: "Maken" }));
    expect(onMaken).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Start/ }).getAttribute("aria-current")).toBe("page");
  });

  it("pijltjes lopen door de tabs", () => {
    render(<Balk />);
    const start = screen.getByRole("button", { name: /Start/ });
    start.focus();
    fireEvent.keyDown(start, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /Profiel/ }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(start);
  });

  it("de balk is een benoemde navigatie en toont de badge", () => {
    render(<Balk variant="spotlight" />);
    expect(screen.getByRole("navigation", { name: "Menu" })).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
  });
});
