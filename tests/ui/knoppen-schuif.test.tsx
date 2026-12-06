/** SlideToConfirm, CartStepper, ThemeSwitch en VolumeControl, in CSS en Tailwind. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as SlideCss from "../../packages/ui/src/components/slide-to-confirm";
import * as SlideTw from "../../packages/ui/src/tailwind/slide-to-confirm";
import * as CartCss from "../../packages/ui/src/components/cart-stepper";
import * as CartTw from "../../packages/ui/src/tailwind/cart-stepper";
import * as ThemeCss from "../../packages/ui/src/components/theme-switch";
import * as ThemeTw from "../../packages/ui/src/tailwind/theme-switch";
import * as VolCss from "../../packages/ui/src/components/volume-control";
import * as VolTw from "../../packages/ui/src/tailwind/volume-control";

afterEach(() => vi.useRealTimers());

describe.each([
  ["CSS", SlideCss],
  ["Tailwind", SlideTw],
])("SlideToConfirm (%s)", (_, S) => {
  it("bevestigt met het toetsenbord en toont doneLabel", async () => {
    const onConfirm = vi.fn(async () => true);
    render(<S.SlideToConfirm label="Schuif om te betalen" doneLabel="Betaald" handleLabel="Betalen" onConfirm={onConfirm} />);
    expect(screen.getByText("Schuif om te betalen")).toBeTruthy();
    // Een klik zonder muis (detail 0) is Enter of spatie.
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Betalen" }), { detail: 0 });
    });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Betaald")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Betalen" }).hasAttribute("disabled")).toBe(true);
  });

  it("een gewone muisklik bevestigt niet (je moet schuiven)", () => {
    const onConfirm = vi.fn();
    render(<S.SlideToConfirm handleLabel="Betalen" onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: "Betalen" }), { detail: 1 });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("false geeft de foutstatus", async () => {
    const { container } = render(<S.SlideToConfirm handleLabel="Ga" errorLabel="Mislukt" onConfirm={() => false} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Ga" }), { detail: 0 });
    });
    expect(screen.getByText("Mislukt")).toBeTruthy();
    expect(container.firstElementChild?.getAttribute("data-state")).toBe("error");
  });

  it("resetAfter zet de schuif terug", async () => {
    vi.useFakeTimers();
    render(<S.SlideToConfirm handleLabel="Ga" label="Start" doneLabel="Klaar" resetAfter={1000} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Ga" }), { detail: 0 });
    });
    expect(screen.getByText("Klaar")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByText("Start")).toBeTruthy();
  });
});

describe.each([
  ["CSS", CartCss],
  ["Tailwind", CartTw],
])("CartStepper (%s)", (_, C) => {
  it("wordt een stepper met totaal en klapt dicht na settleAfter", () => {
    vi.useFakeTimers();
    const onCountChange = vi.fn();
    render(<C.CartStepper price={24} settleAfter={1000} onCountChange={onCountChange} />);
    fireEvent.click(screen.getByRole("button", { name: /In het mandje · €\s?24,00/ }));
    expect(onCountChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Eén meer" }));
    fireEvent.click(screen.getByRole("button", { name: "Eén meer" }));
    expect(onCountChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByText(/€\s?72,00/)).toBeTruthy();
    expect(screen.getAllByText("+1").length).toBeGreaterThan(0);
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("button", { name: "3 in je mandje" })).toBeTruthy();
  });

  it("terug naar 0 geeft de gewone knop terug", () => {
    render(<C.CartStepper settleAfter={0} />);
    fireEvent.click(screen.getByRole("button", { name: "In het mandje" }));
    fireEvent.click(screen.getByRole("button", { name: "Eén minder" }));
    expect(screen.getByRole("button", { name: "In het mandje" })).toBeTruthy();
  });

  it("houdt max aan", () => {
    render(<C.CartStepper defaultCount={1} max={2} settleAfter={0} />);
    fireEvent.click(screen.getByRole("button", { name: "1 in je mandje" }));
    fireEvent.click(screen.getByRole("button", { name: "Eén meer" }));
    expect((screen.getByRole("button", { name: "Eén meer" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe.each([
  ["CSS", ThemeCss],
  ["Tailwind", ThemeTw],
])("ThemeSwitch (%s)", (_, T) => {
  it("is een switch die tussen licht en donker wisselt", () => {
    const onCheckedChange = vi.fn();
    render(<T.ThemeSwitch onCheckedChange={onCheckedChange} caption={["Dag", "Nacht"]} />);
    const knop = screen.getByRole("switch", { name: "Donkere modus" });
    expect(knop.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByText("Dag")).toBeTruthy();
    fireEvent.click(knop);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(knop.getAttribute("aria-checked")).toBe("true");
    expect(knop.getAttribute("data-state")).toBe("dark");
    expect(screen.getByText("Nacht")).toBeTruthy();
  });

  it("volgt checked (controlled)", () => {
    const { rerender } = render(<T.ThemeSwitch checked={false} />);
    fireEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
    rerender(<T.ThemeSwitch checked />);
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true");
  });
});

describe.each([
  ["CSS", VolCss],
  ["Tailwind", VolTw],
])("VolumeControl (%s)", (_, V) => {
  it("is een slider met procent en dempknop die het volume onthoudt", () => {
    const onValueChange = vi.fn();
    render(<V.VolumeControl defaultValue={40} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(screen.getByText("40%")).toBeTruthy();
    fireEvent.change(slider, { target: { value: "70" } });
    expect(onValueChange).toHaveBeenLastCalledWith(70);
    fireEvent.click(screen.getByRole("button", { name: "Dempen" }));
    expect(screen.getByText("0%")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Geluid aan" }));
    expect(onValueChange).toHaveBeenLastCalledWith(70);
  });

  it("toont maxHint op 100 %", () => {
    const { container } = render(<V.VolumeControl defaultValue={100} label="Muziek" maxHint="Max" />);
    expect(screen.getByRole("slider", { name: "Muziek" })).toBeTruthy();
    expect(container.firstElementChild?.hasAttribute("data-max")).toBe(true);
    expect(screen.getByText("Max")).toBeTruthy();
  });
});
