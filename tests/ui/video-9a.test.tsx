/** Video-reeks 9, deel A: MenuToggle, PasswordStrength, Pagination-stijlen en Dialog-animaties. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as BurgerCss from "../../packages/ui/src/components/menu-toggle";
import * as BurgerTw from "../../packages/ui/src/tailwind/menu-toggle";
import * as PwdCss from "../../packages/ui/src/components/password-strength";
import * as PwdTw from "../../packages/ui/src/tailwind/password-strength";
import * as PagCss from "../../packages/ui/src/components/pagination";
import * as PagTw from "../../packages/ui/src/tailwind/pagination";
import * as DlgCss from "../../packages/ui/src/components/dialog";
import * as DlgTw from "../../packages/ui/src/tailwind/dialog";

describe.each([
  ["CSS", BurgerCss],
  ["Tailwind", BurgerTw],
])("MenuToggle (%s)", (_, M) => {
  it("schakelt aria-expanded en meldt de nieuwe stand", () => {
    const onOpenChange = vi.fn();
    render(<M.MenuToggle variant="arrow" onOpenChange={onOpenChange} />);
    const knop = screen.getByRole("button", { name: "Menu" });
    expect(knop.getAttribute("aria-expanded")).toBe("false");
    expect(knop.getAttribute("data-variant")).toBe("arrow");
    fireEvent.click(knop);
    expect(knop.getAttribute("aria-expanded")).toBe("true");
    expect(knop.getAttribute("data-state")).toBe("open");
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});

describe.each([
  ["CSS", PwdCss],
  ["Tailwind", PwdTw],
])("PasswordStrength (%s)", (_, M) => {
  it("vinkt regels af en toont de sterkte", () => {
    render(<M.PasswordStrength />);
    const veld = screen.getByLabelText("Wachtwoord") as HTMLInputElement;
    expect(veld.type).toBe("password");
    const meter = screen.getByRole("meter", { name: "Sterkte" });
    expect(meter.getAttribute("aria-valuenow")).toBe("0");
    fireEvent.change(veld, { target: { value: "abc" } });
    expect(meter.getAttribute("aria-valuetext")).toBe("Zwak");
    fireEvent.change(veld, { target: { value: "Zomer2026!" } });
    expect(meter.getAttribute("aria-valuenow")).toBe("4");
    expect(meter.getAttribute("aria-valuetext")).toBe("Sterk");
    expect(document.querySelectorAll("li[data-ok]").length).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: "Wachtwoord tonen" }));
    expect(veld.type).toBe("text");
    expect(screen.getByRole("button", { name: "Wachtwoord verbergen" }).getAttribute("aria-pressed")).toBe("true");
  });
});

describe.each([
  ["CSS", PagCss],
  ["Tailwind", PagTw],
])("Pagination-stijlen (%s)", (_, M) => {
  it("dots heeft een naam per bolletje en aria-current", () => {
    const onPageChange = vi.fn();
    render(<M.Pagination variant="dots" page={2} pageCount={5} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Pagina 2" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Pagina 4" }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it("progress toont 3 / 5 zonder paginaknoppen", () => {
    render(<M.Pagination variant="progress" page={3} pageCount={5} onPageChange={() => {}} />);
    expect(screen.getByText("3 / 5")).toBeTruthy();
    expect(screen.getAllByRole("button").length).toBe(2);
  });

  it("steps markeert de afgewerkte stappen", () => {
    const { container } = render(<M.Pagination variant="steps" page={3} pageCount={5} onPageChange={() => {}} />);
    expect(container.querySelectorAll("[data-done]").length).toBe(2);
    expect(container.firstElementChild!.getAttribute("data-variant")).toBe("steps");
  });
});

describe.each([
  ["CSS", DlgCss],
  ["Tailwind", DlgTw],
])("Dialog-animaties (%s)", (_, M) => {
  it("zet de gekozen animatie op het venster", () => {
    render(
      <M.Dialog defaultOpen>
        <M.DialogContent animation="swing">
          <M.DialogTitle>Hallo</M.DialogTitle>
        </M.DialogContent>
      </M.Dialog>
    );
    expect(screen.getByRole("dialog").getAttribute("data-animation")).toBe("swing");
  });
});
