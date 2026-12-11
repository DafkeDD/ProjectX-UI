/** Video-reeks 11, deel B: Dialog-animaties sheet en zoom. */
import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as DlgCss from "../../packages/ui/src/components/dialog";
import * as DlgTw from "../../packages/ui/src/tailwind/dialog";

describe.each([
  ["CSS", DlgCss],
  ["Tailwind", DlgTw],
])("Dialog sheet en zoom (%s)", (_, M) => {
  function Venster({ animation }: { animation: "sheet" | "zoom" | "fade" }) {
    return (
      <M.Dialog>
        <M.DialogTrigger>Openen</M.DialogTrigger>
        <M.DialogContent animation={animation}>
          <M.DialogTitle>Titel</M.DialogTitle>
          <M.DialogDescription>Tekst</M.DialogDescription>
        </M.DialogContent>
      </M.Dialog>
    );
  }

  it("sheet zet het venster onderaan (data-sheet op de overlay)", () => {
    render(<Venster animation="sheet" />);
    fireEvent.click(screen.getByRole("button", { name: "Openen" }));
    const venster = screen.getByRole("dialog");
    expect(venster.getAttribute("data-animation")).toBe("sheet");
    expect(venster.closest("[data-sheet]")).toBeTruthy();
  });

  it("zoom laat het venster groeien vanuit de knop", () => {
    render(<Venster animation="zoom" />);
    const knop = screen.getByRole("button", { name: "Openen" });
    knop.focus();
    fireEvent.click(knop);
    const venster = screen.getByRole("dialog");
    expect(venster.getAttribute("data-animation")).toBe("zoom");
    expect(venster.style.transformOrigin).not.toBe("");
  });

  it("andere animaties hebben geen data-sheet en geen eigen oorsprong", () => {
    render(<Venster animation="fade" />);
    fireEvent.click(screen.getByRole("button", { name: "Openen" }));
    const venster = screen.getByRole("dialog");
    expect(venster.closest("[data-sheet]")).toBeNull();
    expect(venster.style.transformOrigin).toBe("");
  });
});
