/** VerifyCode: code intikken, vanzelf controleren, foutmelding, bevestiging en opnieuw sturen. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/verify-code";
import * as Tw from "../../packages/ui/src/tailwind/verify-code";

afterEach(() => vi.useRealTimers());

const tik = (code: string) => {
  const vakjes = screen.getAllByRole("textbox");
  code.split("").forEach((cijfer, i) => fireEvent.change(vakjes[i], { target: { value: cijfer } }));
};

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("VerifyCode (%s)", (_, V) => {
  it("de knop vult per cijfer en de juiste code toont de bevestiging", async () => {
    const onVerify = vi.fn((code: string) => code === "3434");
    const onContinue = vi.fn();
    render(<V.VerifyCode destination="+32 470 •• •• 86" onVerify={onVerify} onContinue={onContinue} />);
    expect(screen.getByRole("group", { name: "Bevestig je nummer" })).toBeTruthy();
    const knop = screen.getByRole("button", { name: /Code controleren/ });
    expect((knop as HTMLButtonElement).disabled).toBe(true);
    tik("34");
    expect(knop.getAttribute("style")).toContain("--lui-verify-fill: 0.5");
    await act(async () => tik("3434"));
    expect(onVerify).toHaveBeenCalledWith("3434");
    expect(await screen.findByRole("group", { name: "Bevestigd" })).toBeTruthy();
    const verder = screen.getByRole("button", { name: /Verder/ });
    expect(document.activeElement).toBe(verder);
    fireEvent.click(verder);
    expect(onContinue).toHaveBeenCalled();
  });

  it("een verkeerde code wist de vakjes en meldt het", async () => {
    render(<V.VerifyCode onVerify={() => false} />);
    await act(async () => tik("1234"));
    expect(screen.getByRole("status").textContent).toContain("klopt niet");
    expect(screen.getAllByRole("textbox").map((v) => (v as HTMLInputElement).value).join("")).toBe("");
    // Opnieuw beginnen haalt de melding weg.
    fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "5" } });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("zonder autoVerify controleert pas de knop", async () => {
    const onVerify = vi.fn(() => true);
    render(<V.VerifyCode autoVerify={false} onVerify={onVerify} />);
    await act(async () => tik("3434"));
    expect(onVerify).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Code controleren/ })));
    expect(onVerify).toHaveBeenCalledWith("3434");
  });

  it("opnieuw sturen kan pas na de teller", () => {
    vi.useFakeTimers();
    const onResend = vi.fn();
    render(<V.VerifyCode resendAfter={2} onResend={onResend} />);
    expect(screen.getByText("Opnieuw sturen over 0:02")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1000));
    act(() => void vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw sturen" }));
    expect(onResend).toHaveBeenCalled();
    expect(screen.getByText("Opnieuw sturen over 0:02")).toBeTruthy();
  });
});
