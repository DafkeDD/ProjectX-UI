/** AuthSlider: wisselen tussen aanmelden en account maken, focus en het bedekte formulier. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/auth-slider";
import * as Tw from "../../packages/ui/src/tailwind/auth-slider";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("AuthSlider (%s)", (_, M) => {
  const formulieren = {
    signIn: <input aria-label="Gebruikersnaam" />,
    signUp: <input aria-label="Volledige naam" />,
  };

  it("start op aanmelden; het formulier voor een account is bedekt en onbereikbaar", () => {
    const { container } = render(<M.AuthSlider {...formulieren} />);
    expect(container.firstElementChild?.getAttribute("data-mode")).toBe("signin");
    expect(screen.getByRole("region", { name: "Aanmelden" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Account maken" })).toBeNull();
    const verborgen = container.querySelector('[data-side="signup"]')!;
    expect(verborgen.hasAttribute("inert")).toBe(true);
    expect(screen.getByRole("heading", { name: "Nieuw hier?" })).toBeTruthy();
  });

  it("de knop in het paneel schuift naar account maken en zet de focus op het eerste veld", () => {
    vi.useFakeTimers();
    const wissel = vi.fn();
    const { container } = render(<M.AuthSlider {...formulieren} onModeChange={wissel} />);
    fireEvent.click(screen.getByRole("button", { name: /Account maken/ }));
    expect(wissel).toHaveBeenCalledWith("signup");
    expect(container.firstElementChild?.getAttribute("data-mode")).toBe("signup");
    act(() => void vi.advanceTimersByTime(100));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Volledige naam" }));
    expect(container.querySelector('[data-side="signin"]')!.hasAttribute("inert")).toBe(true);
    expect(screen.getByRole("heading", { name: "Welkom terug" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Aanmelden/ }));
    expect(wissel).toHaveBeenLastCalledWith("signin");
    act(() => void vi.advanceTimersByTime(100));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Gebruikersnaam" }));
    vi.useRealTimers();
  });

  it("werkt controlled en neemt eigen teksten, badge en voettekst", () => {
    const { container, rerender } = render(
      <M.AuthSlider {...formulieren} mode="signup" badge="Toegang" panelFooter="SSO" texts={{ signUpPanelTitle: "Hallo opnieuw" }} />
    );
    expect(container.firstElementChild?.getAttribute("data-mode")).toBe("signup");
    expect(screen.getByRole("heading", { name: "Hallo opnieuw" })).toBeTruthy();
    expect(screen.getByText("Toegang")).toBeTruthy();
    expect(screen.getByText("SSO")).toBeTruthy();
    // Controlled: klikken verandert niets zolang de ouder de mode niet aanpast.
    fireEvent.click(screen.getByRole("button", { name: /Aanmelden/ }));
    expect(container.firstElementChild?.getAttribute("data-mode")).toBe("signup");
    rerender(<M.AuthSlider {...formulieren} mode="signin" />);
    expect(container.firstElementChild?.getAttribute("data-mode")).toBe("signin");
  });
});
