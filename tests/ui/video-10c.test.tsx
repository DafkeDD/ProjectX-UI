/** Video-reeks 10, deel C: Stepper in zes stijlen, BalanceCard, DropCountdown en PullCord. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as StCss from "../../packages/ui/src/components/stepper";
import * as StTw from "../../packages/ui/src/tailwind/stepper";
import * as BcCss from "../../packages/ui/src/components/balance-card";
import * as BcTw from "../../packages/ui/src/tailwind/balance-card";
import * as DcCss from "../../packages/ui/src/components/drop-countdown";
import * as DcTw from "../../packages/ui/src/tailwind/drop-countdown";
import * as PcCss from "../../packages/ui/src/components/pull-cord";
import * as PcTw from "../../packages/ui/src/tailwind/pull-cord";

const STAPPEN = [{ label: "Mandje" }, { label: "Adres" }, { label: "Betalen" }, { label: "Klaar" }];

describe.each([
  ["CSS", StCss],
  ["Tailwind", StTw],
])("Stepper stijlen (%s)", (_, M) => {
  it.each(["numbered", "icons", "breadcrumb"] as const)("%s markeert de huidige stap en laat teruggaan", (variant) => {
    const onStepClick = vi.fn();
    render(<M.Stepper variant={variant} steps={STAPPEN} current={2} onStepClick={onStepClick} />);
    const huidig = screen.getByRole("button", { name: /Betalen/ });
    expect(huidig.getAttribute("aria-current")).toBe("step");
    expect((screen.getByRole("button", { name: /Klaar/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /Mandje/ }));
    expect(onStepClick).toHaveBeenCalledWith(0);
  });

  it("segments toont 'Stap 3 van 4' en vult drie stukken", () => {
    const { container } = render(<M.Stepper variant="segments" steps={STAPPEN} current={2} />);
    expect(screen.getByRole("group", { name: "Voortgang" }).textContent).toContain("Stap 3 van 4");
    const stukken = container.querySelectorAll("li");
    expect(Array.from(stukken).map((s) => s.getAttribute("data-state"))).toEqual(["done", "done", "active", "todo"]);
    expect(screen.getByLabelText("Betalen").getAttribute("aria-current")).toBe("step");
  });

  it("tracking zet het busje op de juiste plek", () => {
    const { container } = render(<M.Stepper variant="tracking" steps={STAPPEN} current={2} />);
    const groep = container.firstElementChild as HTMLElement;
    expect(groep.style.getPropertyValue("--lui-stepper-p")).toMatch(/^66\.6/);
    expect(screen.getByText("Betalen").closest("li")!.getAttribute("aria-current")).toBe("step");
  });

  it("ring toont het nummer, de stap en de volgende; klaar toont een vinkje", () => {
    const { rerender } = render(<M.Stepper variant="ring" steps={STAPPEN} current={1} texts={{ next: "Daarna: {label}" }} />);
    const groep = screen.getByRole("group", { name: "Voortgang" });
    expect(groep.textContent).toContain("2");
    expect(groep.textContent).toContain("Adres");
    expect(groep.textContent).toContain("Daarna: Betalen");
    rerender(<M.Stepper variant="ring" steps={STAPPEN} current={4} />);
    expect(groep.hasAttribute("data-done")).toBe(true);
    expect(groep.textContent).toContain("Klaar");
    expect(groep.querySelector("span svg")).toBeTruthy();
  });
});

describe.each([
  ["CSS", BcCss],
  ["Tailwind", BcTw],
])("BalanceCard (%s)", (_, M) => {
  it("kleurt volgens het saldo en meldt het eindbedrag", () => {
    const { container, rerender } = render(<M.BalanceCard balance={60} max={2000} />);
    const kaart = container.firstElementChild as HTMLElement;
    expect(kaart.getAttribute("data-tone")).toBe("low");
    expect(kaart.style.getPropertyValue("--lui-bcard-level")).toBe("3%");
    expect(screen.getByRole("status").textContent).toContain("Bijna leeg");
    expect(container.textContent).toMatch(/€\s60,00/);
    rerender(<M.BalanceCard balance={800} max={2000} />);
    expect(kaart.getAttribute("data-tone")).toBe("mid");
    rerender(<M.BalanceCard balance={1900} max={2000} />);
    expect(kaart.getAttribute("data-tone")).toBe("high");
  });

  it("laadt op bij een storting en loopt leeg bij een uitgave", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<M.BalanceCard balance={100} />);
    const kaart = container.firstElementChild as HTMLElement;
    rerender(<M.BalanceCard balance={2400} />);
    expect(kaart.getAttribute("data-trend")).toBe("up");
    expect(screen.getByRole("status").textContent).toContain("Laadt op");
    act(() => void vi.advanceTimersByTime(1700));
    expect(kaart.hasAttribute("data-trend")).toBe(false);
    rerender(<M.BalanceCard balance={300} />);
    expect(screen.getByRole("status").textContent).toContain("Loopt leeg");
    vi.useRealTimers();
  });
});

describe.each([
  ["CSS", DcCss],
  ["Tailwind", DcTw],
])("DropCountdown (%s)", (_, M) => {
  it("is op slot tot nul en gaat dan open", () => {
    vi.useFakeTimers();
    const onLive = vi.fn();
    const onAction = vi.fn();
    const onNotify = vi.fn();
    render(<M.DropCountdown to={Date.now() + 2000} title="Hoodie" media={<span>foto</span>} onLive={onLive} onAction={onAction} onNotify={onNotify} />);
    expect(screen.getByRole("status").textContent).toContain("Vergrendeld");
    expect(screen.getByRole("img", { name: "Product nog verborgen" })).toBeTruthy();
    const melden = screen.getByRole("button", { name: /Laat me iets weten/ });
    fireEvent.click(melden);
    expect(onNotify).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: /We laten het je weten/ }).getAttribute("aria-pressed")).toBe("true");
    act(() => void vi.advanceTimersByTime(3000));
    expect(onLive).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toContain("Nu live");
    expect(screen.queryByRole("img", { name: "Product nog verborgen" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Shop de drop/ }));
    expect(onAction).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("een moment in het verleden is meteen live", () => {
    render(<M.DropCountdown to={Date.now() - 1000} title="Hoodie" />);
    expect(screen.getByRole("button", { name: /Shop de drop/ })).toBeTruthy();
  });
});

describe.each([
  ["CSS", PcCss],
  ["Tailwind", PcTw],
])("PullCord (%s)", (_, M) => {
  const maak = (onOnChange = vi.fn()) => {
    render(
      <M.PullCord label="Licht" hint="Trek aan het koord" onOnChange={onOnChange}>
        <button type="button">Account maken</button>
      </M.PullCord>,
    );
    return { koord: screen.getByRole("switch", { name: "Licht" }), onOnChange };
  };

  it("een klik zet het licht aan en toont de inhoud", () => {
    const { koord, onOnChange } = maak();
    const inhoud = screen.getByText("Account maken").parentElement!;
    expect(koord.getAttribute("aria-checked")).toBe("false");
    expect(inhoud.hasAttribute("inert")).toBe(true);
    expect(screen.getByText("Trek aan het koord")).toBeTruthy();
    fireEvent.click(koord);
    expect(koord.getAttribute("aria-checked")).toBe("true");
    expect(onOnChange).toHaveBeenCalledWith(true);
    expect(inhoud.hasAttribute("inert")).toBe(false);
    expect(screen.queryByText("Trek aan het koord")).toBeNull();
  });

  it("ver genoeg slepen wisselt, kort slepen niet", () => {
    const { koord } = maak();
    fireEvent.pointerDown(koord, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(koord, { clientY: 130, pointerId: 1 });
    fireEvent.pointerUp(koord, { pointerId: 1 });
    fireEvent.click(koord);
    expect(koord.getAttribute("aria-checked")).toBe("false");
    fireEvent.pointerDown(koord, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(koord, { clientY: 180, pointerId: 1 });
    fireEvent.pointerUp(koord, { pointerId: 1 });
    fireEvent.click(koord);
    expect(koord.getAttribute("aria-checked")).toBe("true");
  });
});
