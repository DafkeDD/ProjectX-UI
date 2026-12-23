/** Video-reeks 12, deel B: StarButton, PinList en AvatarStack. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as StCss from "../../packages/ui/src/components/star-button";
import * as StTw from "../../packages/ui/src/tailwind/star-button";
import * as PlCss from "../../packages/ui/src/components/pin-list";
import * as PlTw from "../../packages/ui/src/tailwind/pin-list";
import * as AsCss from "../../packages/ui/src/components/avatar-stack";
import * as AsTw from "../../packages/ui/src/tailwind/avatar-stack";

describe.each([
  ["CSS", StCss],
  ["Tailwind", StTw],
])("StarButton (%s)", (_, M) => {
  it("telt er één bij als de ster aan gaat en weer af", () => {
    const onPressedChange = vi.fn();
    render(<M.StarButton count={23} label="Ster" onPressedChange={onPressedChange} />);
    const knop = screen.getByRole("button", { name: "Ster, 23" });
    expect(knop.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(knop);
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("button", { name: "Ster, 24" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(knop);
    expect(screen.getByRole("button", { name: "Ster, 23" })).toBeTruthy();
  });
  it("zonder count geen teller", () => {
    render(<M.StarButton label="Favoriet" />);
    expect(screen.getByRole("button", { name: "Favoriet" }).textContent).toBe("");
  });
});

describe.each([
  ["CSS", PlCss],
  ["Tailwind", PlTw],
])("PinList (%s)", (_, M) => {
  const ITEMS = [
    { id: "a", title: "Maya" },
    { id: "b", title: "Noah" },
    { id: "c", title: "Lina" },
  ];
  const namen = () => screen.getAllByRole("listitem").map((li) => li.textContent);

  it("vastpinnen zet de rij bovenaan, losmaken terug", () => {
    const onPinnedChange = vi.fn();
    render(<M.PinList items={ITEMS} onPinnedChange={onPinnedChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Lina vastpinnen" }));
    expect(onPinnedChange).toHaveBeenLastCalledWith(["c"]);
    expect(namen()).toEqual(["Lina", "Maya", "Noah"]);
    fireEvent.click(screen.getByRole("button", { name: "Noah vastpinnen" }));
    expect(namen()).toEqual(["Noah", "Lina", "Maya"]);
    fireEvent.click(screen.getByRole("button", { name: "Lina losmaken" }));
    expect(namen()).toEqual(["Noah", "Maya", "Lina"]);
    expect(screen.getByRole("button", { name: "Noah losmaken" }).getAttribute("aria-pressed")).toBe("true");
  });
});

describe.each([
  ["CSS", AsCss],
  ["Tailwind", AsTw],
])("AvatarStack (%s)", (_, M) => {
  const MENSEN = ["Maya", "Noah", "Lina", "Finn", "Zoë"].map((name) => ({ name }));
  it("toont +n en klapt uit", () => {
    const onExpandedChange = vi.fn();
    render(<M.AvatarStack people={MENSEN} max={3} onExpandedChange={onExpandedChange} />);
    const knop = screen.getByRole("button", { name: "Toon alle 5 ontvangers" });
    expect(knop.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByText("+2")).toBeTruthy();
    fireEvent.click(knop);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("button", { name: "Ontvangers inklappen" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Zoë")).toBeTruthy();
  });
  it("geen +n als iedereen past", () => {
    render(<M.AvatarStack people={MENSEN.slice(0, 2)} />);
    expect(screen.queryByText(/^\+/)).toBeNull();
  });
});

describe("Labels voor release v0.7.0", () => {
  it("alleen de componenten van reeks 12 staan op nieuw, niets op bijgewerkt", async () => {
    const { COMPONENTS } = await import("../../apps/docs/content/catalog");
    expect(COMPONENTS.filter((c) => c.isNew).map((c) => c.slug).sort()).toEqual(
      ["avatar-stack", "fan-carousel", "pin-list", "star-button", "swipe-deck"]
    );
    expect(COMPONENTS.filter((c) => c.isUpdated)).toEqual([]);
    expect(COMPONENTS.flatMap((c) => c.demos).filter((d) => d.isNew || d.isUpdated)).toEqual([]);
  });
});
