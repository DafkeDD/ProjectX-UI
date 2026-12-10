/** Video-reeks 10, deel E: AuthFlip en AuthMood. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as AfCss from "../../packages/ui/src/components/auth-flip";
import * as AfTw from "../../packages/ui/src/tailwind/auth-flip";
import * as AmCss from "../../packages/ui/src/components/auth-mood";
import * as AmTw from "../../packages/ui/src/tailwind/auth-mood";

describe.each([
  ["CSS", AfCss],
  ["Tailwind", AfTw],
])("AuthFlip (%s)", (_, M) => {
  function Link() {
    const flip = M.useAuthFlip();
    return (
      <button type="button" onClick={() => flip?.setMode("signup")}>
        Nog geen account?
      </button>
    );
  }

  it("draait om via de knoppen en maakt alleen de zichtbare kant bereikbaar", () => {
    const onModeChange = vi.fn();
    render(
      <M.AuthFlip
        onModeChange={onModeChange}
        signIn={<input aria-label="E-mail aanmelden" />}
        signUp={<input aria-label="Naam registreren" />}
      />,
    );
    const voor = screen.getByLabelText("E-mail aanmelden").closest("section")!;
    const achter = screen.getByLabelText("Naam registreren").closest("section")!;
    expect(achter.hasAttribute("inert")).toBe(true);
    expect(voor.hasAttribute("inert")).toBe(false);
    const registreer = screen.getByRole("button", { name: "Account maken" });
    expect(screen.getByRole("button", { name: "Aanmelden" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(registreer);
    expect(onModeChange).toHaveBeenCalledWith("signup");
    expect(registreer.getAttribute("aria-pressed")).toBe("true");
    expect(voor.hasAttribute("inert")).toBe(true);
    expect(voor.getAttribute("aria-hidden")).toBe("true");
    expect(achter.hasAttribute("inert")).toBe(false);
  });

  it("een link in het formulier draait om en zet de focus op het eerste veld", () => {
    render(<M.AuthFlip switcher={false} signIn={<Link />} signUp={<input aria-label="Naam" />} />);
    expect(screen.queryByRole("group")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Nog geen account?" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Naam"));
  });

  it("geeft elke kant zijn eigen kleur", () => {
    const { container } = render(<M.AuthFlip tones={{ signin: "var(--red)", signup: "var(--blue)" }} signIn="A" signUp="B" />);
    const flip = container.firstElementChild as HTMLElement;
    expect(flip.style.getPropertyValue("--lui-authflip-a")).toBe("var(--red)");
    expect(flip.style.getPropertyValue("--lui-authflip-b")).toBe("var(--blue)");
  });
});

describe.each([
  ["CSS", AmCss],
  ["Tailwind", AmTw],
])("AuthMood (%s)", (_, M) => {
  function Link({ naar }: { naar: "signin" | "signup" }) {
    const mood = M.useAuthMood();
    return (
      <button type="button" onClick={() => mood?.setMode(naar)}>
        Wissel naar {naar}
      </button>
    );
  }

  it("vervaagt naar het andere formulier en wisselt de sfeer", () => {
    vi.useFakeTimers();
    const onModeChange = vi.fn();
    const { container } = render(
      <M.AuthMood
        title="Welkom"
        media={{ signin: <span>dag</span>, signup: <span>avond</span> }}
        onModeChange={onModeChange}
        signIn={
          <>
            <h3>Welkom terug</h3>
            <Link naar="signup" />
          </>
        }
        signUp={
          <>
            <input aria-label="Naam" />
            <Link naar="signin" />
          </>
        }
      />,
    );
    const kaart = container.firstElementChild as HTMLElement;
    expect(kaart.getAttribute("data-mode")).toBe("signin");
    fireEvent.click(screen.getByRole("button", { name: "Wissel naar signup" }));
    expect(onModeChange).toHaveBeenCalledWith("signup");
    expect(kaart.getAttribute("data-mode")).toBe("signup");
    // Tijdens het vervagen staat het oude formulier er nog.
    expect(screen.getByText("Welkom terug")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(200));
    expect(screen.queryByText("Welkom terug")).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Naam"));
    vi.useRealTimers();
  });

  it("verbergt het beeld voor schermlezers", () => {
    render(<M.AuthMood title="Welkom" media={{ signin: <span>dag</span> }} signIn={<p>Aanmelden</p>} signUp={<p>Registreren</p>} />);
    expect(screen.getByText("Welkom").closest("[aria-hidden='true']")).toBeTruthy();
    expect(screen.getByText("Aanmelden")).toBeTruthy();
  });
});
