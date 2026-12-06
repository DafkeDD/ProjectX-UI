/** SignInCard: aanmelden, account maken, wachtwoord vergeten, controle en foutmeldingen. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/sign-in-card";
import * as Tw from "../../packages/ui/src/tailwind/sign-in-card";

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("SignInCard (%s)", (_, S) => {
  const typ = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("meldt aan met e-mail, wachtwoord en onthoud mij", async () => {
    const onSignIn = vi.fn(async () => true);
    render(<S.SignInCard onSignIn={onSignIn} />);
    expect(screen.getByRole("form", { name: "Meld je aan om verder te gaan." })).toBeTruthy();
    typ("E-mailadres", " clara@studio.be ");
    typ("Wachtwoord", "geheim");
    fireEvent.click(screen.getByRole("checkbox", { name: "Onthoud mij" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Aanmelden" }));
    });
    expect(onSignIn).toHaveBeenCalledWith({ email: "clara@studio.be", password: "geheim", remember: true });
  });

  it("controleert de velden en roept de handler dan niet aan", async () => {
    const onSignIn = vi.fn();
    render(<S.SignInCard onSignIn={onSignIn} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Aanmelden" }));
    });
    expect(onSignIn).not.toHaveBeenCalled();
    expect(screen.getAllByText("Vul dit veld in.")).toHaveLength(2);
    expect(screen.getByLabelText("E-mailadres").getAttribute("aria-invalid")).toBe("true");
    typ("E-mailadres", "geen-adres");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Aanmelden" }));
    });
    expect(screen.getByText("Dit is geen geldig e-mailadres.")).toBeTruthy();
  });

  it("toont een eigen foutmelding van de server", async () => {
    render(<S.SignInCard onSignIn={async () => "Fout wachtwoord."} />);
    typ("E-mailadres", "a@b.be");
    typ("Wachtwoord", "x");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Aanmelden" }));
    });
    expect(screen.getByRole("alert").textContent).toContain("Fout wachtwoord.");
  });

  it("account maken: naam op de lidkaart, sterkte en gelijke wachtwoorden", async () => {
    const onSignUp = vi.fn();
    const onModeChange = vi.fn();
    const { container } = render(<S.SignInCard onSignUp={onSignUp} onModeChange={onModeChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Account maken" }));
    expect(onModeChange).toHaveBeenCalledWith("signup");
    typ("Volledige naam", "John");
    expect(container.textContent).toContain("John");
    typ("E-mailadres", "john@studio.be");
    typ("Wachtwoord", "Sterk-Wachtwoord1");
    expect(screen.getByText("Sterk")).toBeTruthy();
    typ("Bevestig wachtwoord", "iets anders");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Account maken" }));
    });
    expect(screen.getByText("De wachtwoorden zijn niet gelijk.")).toBeTruthy();
    typ("Bevestig wachtwoord", "Sterk-Wachtwoord1");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Account maken" }));
    });
    expect(onSignUp).toHaveBeenCalledWith({ name: "John", email: "john@studio.be", password: "Sterk-Wachtwoord1" });
  });

  it("wachtwoord vergeten stuurt een link en gaat terug", async () => {
    const onResetPassword = vi.fn(async () => true);
    render(<S.SignInCard onResetPassword={onResetPassword} />);
    fireEvent.click(screen.getByRole("button", { name: "Wachtwoord vergeten?" }));
    expect(screen.getByRole("heading", { name: "We helpen je terug." })).toBeTruthy();
    typ("E-mailadres", "clara@studio.be");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Stuur herstellink" }));
    });
    expect(onResetPassword).toHaveBeenCalledWith("clara@studio.be");
    expect(screen.getByRole("status").textContent).toContain("clara@studio.be");
    fireEvent.click(screen.getByRole("button", { name: "Terug naar aanmelden" }));
    expect(screen.getByRole("heading", { name: "Meld je aan om verder te gaan." })).toBeTruthy();
  });

  it("wachtwoord tonen en zonder paneel", () => {
    const { container } = render(<S.SignInCard hideAside />);
    const veld = screen.getByLabelText("Wachtwoord") as HTMLInputElement;
    expect(veld.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Wachtwoord tonen" }));
    expect(veld.type).toBe("text");
    expect(screen.getByRole("button", { name: "Wachtwoord verbergen" }).getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).not.toContain("Rustig beginnen.");
  });
});
