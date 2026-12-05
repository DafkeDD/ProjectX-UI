/** PlanCheckout: betalen → bezig → ontvangstbewijs, en de foutstatus. */
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Css from "../../packages/ui/src/components/plan-checkout";
import * as Tw from "../../packages/ui/src/tailwind/plan-checkout";

afterEach(() => vi.useRealTimers());

describe.each([
  ["CSS", Css],
  ["Tailwind", Tw],
])("PlanCheckout (%s)", (_, P) => {
  const kassa = (props: Partial<Css.PlanCheckoutProps> = {}) =>
    render(
      <P.PlanCheckout
        plan="Pro"
        amount={20}
        features={["Onbeperkt", "Support"]}
        method={{ brand: "Visa", last4: "4242" }}
        email="maya@studio.be"
        orderId="PX-12345"
        minDuration={1000}
        {...props}
      />
    );

  it("toont plan, bedrag, kenmerken en betaalmiddel", () => {
    kassa();
    expect(screen.getByRole("group", { name: "Pro" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Betalen €\s?20,00/ })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Visa ·· 4242")).toBeTruthy();
  });

  it("betaalt, wacht minDuration en toont het ontvangstbewijs", async () => {
    vi.useFakeTimers();
    const onPay = vi.fn(async () => true);
    const onDone = vi.fn();
    kassa({ onPay, onDone });
    fireEvent.click(screen.getByRole("button", { name: /Betalen/ }));
    expect(onPay).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("group").getAttribute("data-state")).toBe("busy");
    expect(screen.getByRole("status").textContent).toBe("Bezig met betalen…");
    expect((screen.getByRole("button", { name: /Bezig/ }) as HTMLButtonElement).disabled).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByRole("group", { name: "Betaling gelukt" }).getAttribute("data-state")).toBe("done");
    expect(screen.getByText("Ontvangstbewijs verstuurd naar maya@studio.be")).toBeTruthy();
    expect(screen.getByText("PX-12345")).toBeTruthy();
    expect(screen.getByText("Pro is actief")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Klaar" }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("false van onPay geeft de foutmelding en je kan opnieuw betalen", async () => {
    vi.useFakeTimers();
    kassa({ onPay: () => false });
    fireEvent.click(screen.getByRole("button", { name: /Betalen/ }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByRole("alert").textContent).toContain("niet gelukt");
    expect((screen.getByRole("button", { name: /Betalen/ }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("teksten zijn te vervangen", () => {
    kassa({ texts: { pay: "Pay" }, locale: "en-US", currency: "USD" });
    expect(screen.getByRole("button", { name: "Pay $20.00" })).toBeTruthy();
  });
});
