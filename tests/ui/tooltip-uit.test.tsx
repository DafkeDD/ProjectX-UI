/** Tooltip met disabled: ook focus opent hem niet (bv. bij een uitgeklapte zijbalk). */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/tooltip";
import * as Tw from "../../packages/ui/src/tailwind/tooltip";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("Tooltip disabled (%s)", (_, M) => {
  it("focus op de knop toont geen uitgeschakelde tooltip", () => {
    render(
      <M.Tooltip content="Vluchten" disabled>
        <button type="button">Vluchten</button>
      </M.Tooltip>
    );
    fireEvent.focus(screen.getByRole("button", { name: "Vluchten" }));
    expect(screen.queryByRole("tooltip", { hidden: true })).toBeNull();
  });

  it("sluit als hij uitgeschakeld wordt terwijl hij open staat", async () => {
    const { rerender } = render(
      <M.Tooltip content="Vluchten">
        <button type="button">Knop</button>
      </M.Tooltip>
    );
    fireEvent.focus(screen.getByRole("button", { name: "Knop" }));
    expect(await screen.findByRole("tooltip", { hidden: true })).toBeTruthy();
    rerender(
      <M.Tooltip content="Vluchten" disabled>
        <button type="button">Knop</button>
      </M.Tooltip>
    );
    await act(() => new Promise((klaar) => setTimeout(klaar, 250)));
    expect(screen.queryByRole("tooltip", { hidden: true })).toBeNull();
  });

  it("tone=accent zet data-tone op de tooltip; standaard niet", async () => {
    const { rerender } = render(
      <M.Tooltip content="Accent" tone="accent">
        <button type="button">A</button>
      </M.Tooltip>
    );
    fireEvent.focus(screen.getByRole("button", { name: "A" }));
    expect((await screen.findByRole("tooltip", { hidden: true })).getAttribute("data-tone")).toBe("accent");
    rerender(
      <M.Tooltip content="Accent">
        <button type="button">A</button>
      </M.Tooltip>
    );
    expect(screen.getByRole("tooltip", { hidden: true }).getAttribute("data-tone")).toBeNull();
  });
});
