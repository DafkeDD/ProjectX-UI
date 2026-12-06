/** HoldToDelete, CopyPill, VoiceNote, ShareBloom en LiveSearch, in CSS en Tailwind. */
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as HoldCss from "../../packages/ui/src/components/hold-to-delete";
import * as HoldTw from "../../packages/ui/src/tailwind/hold-to-delete";
import * as CopyCss from "../../packages/ui/src/components/copy-pill";
import * as CopyTw from "../../packages/ui/src/tailwind/copy-pill";
import * as VoiceCss from "../../packages/ui/src/components/voice-note";
import * as VoiceTw from "../../packages/ui/src/tailwind/voice-note";
import * as BloomCss from "../../packages/ui/src/components/share-bloom";
import * as BloomTw from "../../packages/ui/src/tailwind/share-bloom";
import * as SearchCss from "../../packages/ui/src/components/live-search";
import * as SearchTw from "../../packages/ui/src/tailwind/live-search";

afterEach(() => vi.useRealTimers());

describe.each([
  ["CSS", HoldCss],
  ["Tailwind", HoldTw],
])("HoldToDelete (%s)", (_, H) => {
  beforeEach(() => {
    // requestAnimationFrame en performance.now via nep-timers.
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
  });

  it("bevestigt pas na de volledige duur, met het toetsenbord", () => {
    const onConfirm = vi.fn();
    render(<H.HoldToDelete label="Houd vast" doneLabel="Weg" duration={1000} onConfirm={onConfirm} resetAfter={500} />);
    const knop = screen.getByRole("button", { name: "Houd vast" });
    fireEvent.keyDown(knop, { key: " " });
    act(() => void vi.advanceTimersByTime(500));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("50%")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(600));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toBe("Weg");
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.getByRole("button", { name: "Houd vast" })).toBeTruthy();
  });

  it("loslaten voor het einde breekt af", () => {
    const onConfirm = vi.fn();
    render(<H.HoldToDelete label="Houd vast" duration={1000} onConfirm={onConfirm} />);
    const knop = screen.getByRole("button", { name: "Houd vast" });
    fireEvent.pointerDown(knop, { button: 0, pointerId: 1 });
    act(() => void vi.advanceTimersByTime(400));
    fireEvent.pointerUp(knop, { pointerId: 1 });
    act(() => void vi.advanceTimersByTime(2000));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("0%")).toBeTruthy();
  });
});

describe.each([
  ["CSS", CopyCss],
  ["Tailwind", CopyTw],
])("CopyPill (%s)", (_, C) => {
  it("kopieert de waarde en toont Gekopieerd", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    render(<C.CopyPill value="ui.dafkedd.be/v2" onCopy={onCopy} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Kopieer ui.dafkedd.be/v2" }));
    });
    expect(writeText).toHaveBeenCalledWith("ui.dafkedd.be/v2");
    expect(onCopy).toHaveBeenCalledWith("ui.dafkedd.be/v2");
    expect(screen.getByRole("button", { name: "Gekopieerd" })).toBeTruthy();
  });
});

describe.each([
  ["CSS", VoiceCss],
  ["Tailwind", VoiceTw],
])("VoiceNote (%s)", (_, V) => {
  it("neemt op met timer en verstuurt met de duur", async () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    render(<V.VoiceNote onSend={onSend} resetAfter={1000} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Spraakbericht opnemen" }));
    });
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByText("0:02")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Stoppen en versturen" }));
    expect(onSend).toHaveBeenCalledWith(2);
    expect(screen.getByRole("status").textContent).toBe("Verzonden · 0:02");
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByRole("button", { name: "Spraakbericht opnemen" })).toBeTruthy();
  });

  it("Escape annuleert en onStart false start niet", async () => {
    const onCancel = vi.fn();
    const { rerender } = render(<V.VoiceNote onCancel={onCancel} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Spraakbericht opnemen" }));
    });
    fireEvent.keyDown(screen.getByRole("button", { name: "Stoppen en versturen" }), { key: "Escape" });
    expect(onCancel).toHaveBeenCalled();
    rerender(<V.VoiceNote onStart={() => false} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Spraakbericht opnemen" }));
    });
    expect(screen.queryByRole("button", { name: "Stoppen en versturen" })).toBeNull();
  });
});

describe.each([
  ["CSS", BloomCss],
  ["Tailwind", BloomTw],
])("ShareBloom (%s)", (_, B) => {
  it("opent de opties, kiest er een en bevestigt", async () => {
    const onSelect = vi.fn();
    render(<B.ShareBloom options={[{ label: "Link", icon: "link", onSelect }, { label: "E-mail", icon: "mail" }]} />);
    const knop = screen.getByRole("button", { name: "Delen" });
    expect(knop.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(knop);
    expect(screen.getByRole("button", { name: "Sluiten" }).getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Link" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Link" }));
    });
    expect(onSelect).toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Gedeeld via Link");
  });

  it("Escape klapt dicht en geeft de focus terug", () => {
    render(<B.ShareBloom />);
    fireEvent.click(screen.getByRole("button", { name: "Delen" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Link" }), { key: "Escape" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Delen" }));
  });
});

describe.each([
  ["CSS", SearchCss],
  ["Tailwind", SearchTw],
])("LiveSearch (%s)", (_, S) => {
  it("schuift open, telt treffers en bevestigt met Enter", async () => {
    const onSubmit = vi.fn();
    render(<S.LiveSearch items={["Vloeibaar glas", "Glasplaat", "Spiegel"]} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Zoeken" }));
    const veld = screen.getByRole("searchbox", { name: "Zoeken" });
    fireEvent.change(veld, { target: { value: "glas" } });
    expect(screen.getByRole("status").textContent).toBe("2 resultaten");
    fireEvent.keyDown(veld, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("glas", 2);
    expect(screen.getByRole("status").textContent).toBe("2 gevonden");
  });

  it("Escape wist eerst en klapt dan dicht", () => {
    render(<S.LiveSearch defaultValue="spi" items={["Spiegel"]} />);
    const veld = screen.getByRole("searchbox");
    fireEvent.keyDown(veld, { key: "Escape" });
    expect((veld as HTMLInputElement).value).toBe("");
    fireEvent.keyDown(veld, { key: "Escape" });
    expect(screen.queryByRole("searchbox")).toBeNull();
  });
});
