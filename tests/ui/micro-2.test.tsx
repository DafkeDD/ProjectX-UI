/** Micro-interacties deel 2: PullToRefresh, UndoCountdown, SortableList, PatternLock, TypingBubble. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as PtrCss from "../../packages/ui/src/components/pull-to-refresh";
import * as PtrTw from "../../packages/ui/src/tailwind/pull-to-refresh";
import * as UndoCss from "../../packages/ui/src/components/undo-countdown";
import * as UndoTw from "../../packages/ui/src/tailwind/undo-countdown";
import * as SortCss from "../../packages/ui/src/components/sortable-list";
import * as SortTw from "../../packages/ui/src/tailwind/sortable-list";
import * as LockCss from "../../packages/ui/src/components/pattern-lock";
import * as LockTw from "../../packages/ui/src/tailwind/pattern-lock";
import * as TypeCss from "../../packages/ui/src/components/typing-bubble";
import * as TypeTw from "../../packages/ui/src/tailwind/typing-bubble";

describe.each([
  ["CSS", PtrCss],
  ["Tailwind", PtrTw],
])("PullToRefresh (%s)", (_, M) => {
  it("ververst via de toetsenbordknop en meldt het", async () => {
    let klaar: () => void = () => {};
    const onRefresh = vi.fn(() => new Promise<void>((r) => (klaar = r)));
    const { container } = render(<M.PullToRefresh onRefresh={onRefresh}>lijst</M.PullToRefresh>);
    fireEvent.click(screen.getByRole("button", { name: "Verversen" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(container.firstElementChild!.getAttribute("data-state")).toBe("refreshing");
    expect(screen.getByRole("status").textContent).toMatch(/verversen/i);
    await act(async () => klaar());
    expect(container.firstElementChild!.getAttribute("data-state")).toBe("idle");
  });

  it("ververst na ver genoeg trekken, niet bij een klein rukje", async () => {
    const onRefresh = vi.fn();
    const { container } = render(<M.PullToRefresh onRefresh={onRefresh} threshold={50}>lijst</M.PullToRefresh>);
    // Het scrollgebied is het laatste kind, in beide varianten.
    const scroll = container.firstElementChild!.lastElementChild!;
    fireEvent.pointerDown(scroll, { clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(scroll, { clientY: 30, pointerId: 1 });
    fireEvent.pointerUp(scroll, { pointerId: 1 });
    expect(onRefresh).not.toHaveBeenCalled();
    fireEvent.pointerDown(scroll, { clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(scroll, { clientY: 200, pointerId: 1 });
    fireEvent.pointerUp(scroll, { pointerId: 1 });
    await act(async () => {});
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});

describe.each([
  ["CSS", UndoCss],
  ["Tailwind", UndoTw],
])("UndoCountdown (%s)", (_, M) => {
  it("telt af en verwijdert, tenzij je het ongedaan maakt", () => {
    vi.useFakeTimers();
    try {
      const onDelete = vi.fn();
      const onUndo = vi.fn();
      render(<M.UndoCountdown label="Notities.md" duration={3} onDelete={onDelete} onUndo={onUndo} />);
      fireEvent.click(screen.getByRole("button", { name: "Verwijderen: Notities.md" }));
      const undo = screen.getByRole("button", { name: "Ongedaan maken" });
      expect(document.activeElement).toBe(undo);
      act(() => vi.advanceTimersByTime(1000));
      fireEvent.click(undo);
      expect(onUndo).toHaveBeenCalled();
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Verwijderen: Notities.md" }));
      fireEvent.click(screen.getByRole("button", { name: "Verwijderen: Notities.md" }));
      for (let i = 0; i < 4; i++) act(() => vi.advanceTimersByTime(1000));
      expect(onDelete).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

const TAKEN = [
  { id: "a", label: "Een" },
  { id: "b", label: "Twee" },
  { id: "c", label: "Drie" },
];

describe.each([
  ["CSS", SortCss],
  ["Tailwind", SortTw],
])("SortableList (%s)", (_, M) => {
  const volgorde = () => screen.getAllByRole("listitem").map((li) => li.textContent);

  it("verplaatst met het toetsenbord en meldt elke stap", () => {
    const onItemsChange = vi.fn();
    render(<M.SortableList defaultItems={TAKEN} onItemsChange={onItemsChange} aria-label="Taken" />);
    const greep = screen.getByRole("button", { name: "Een verplaatsen" });
    greep.focus();
    fireEvent.keyDown(greep, { key: " " });
    expect(greep.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toMatch(/opgepakt, positie 1 van 3/);
    fireEvent.keyDown(greep, { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Een verplaatsen" }), { key: "ArrowDown" });
    expect(volgorde()).toEqual(["Twee", "Drie", "Een"]);
    expect(screen.getByRole("status").textContent).toBe("Een naar positie 3 van 3.");
    fireEvent.keyDown(screen.getByRole("button", { name: "Een verplaatsen" }), { key: " " });
    expect(screen.getByRole("status").textContent).toMatch(/neergezet op positie 3/);
    expect(onItemsChange).toHaveBeenLastCalledWith([TAKEN[1], TAKEN[2], TAKEN[0]]);
  });

  it("Escape zet alles terug", () => {
    render(<M.SortableList defaultItems={TAKEN} />);
    const greep = screen.getByRole("button", { name: "Drie verplaatsen" });
    fireEvent.keyDown(greep, { key: "Enter" });
    fireEvent.keyDown(greep, { key: "ArrowUp" });
    expect(volgorde()).toEqual(["Een", "Drie", "Twee"]);
    fireEvent.keyDown(screen.getByRole("button", { name: "Drie verplaatsen" }), { key: "Escape" });
    expect(volgorde()).toEqual(["Een", "Twee", "Drie"]);
    expect(screen.getByRole("status").textContent).toMatch(/geannuleerd/);
  });
});

describe.each([
  ["CSS", LockCss],
  ["Tailwind", LockTw],
])("PatternLock (%s)", (_, M) => {
  const kies = (...n: number[]) => n.forEach((i) => fireEvent.click(screen.getByRole("button", { name: `Punt ${i}` }), { detail: 0 }));

  it("ontgrendelt met het juiste patroon via het toetsenbord", async () => {
    const onComplete = vi.fn((p: number[]) => p.join() === "0,3,6,7");
    const { container } = render(<M.PatternLock onComplete={onComplete} />);
    kies(1, 4, 7, 8);
    expect(screen.getByRole("button", { name: "Punt 4" }).getAttribute("aria-pressed")).toBe("true");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ontgrendelen" })));
    expect(onComplete).toHaveBeenCalledWith([0, 3, 6, 7]);
    expect(container.firstElementChild!.getAttribute("data-state")).toBe("success");
    expect(screen.getByRole("status").textContent).toBe("Ontgrendeld.");
  });

  it("fout patroon wordt rood en wist zichzelf", async () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<M.PatternLock onComplete={() => false} />);
      kies(1, 2, 3, 6);
      await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ontgrendelen" })));
      expect(container.firstElementChild!.getAttribute("data-state")).toBe("error");
      expect(screen.getByRole("status").textContent).toMatch(/Fout patroon/);
      act(() => vi.advanceTimersByTime(900));
      expect(container.firstElementChild!.getAttribute("data-state")).toBe("idle");
      expect(screen.getByRole("button", { name: "Punt 1" }).getAttribute("aria-pressed")).toBe("false");
    } finally {
      vi.useRealTimers();
    }
  });

  it("te kort telt als fout", async () => {
    render(<M.PatternLock minLength={4} onComplete={() => true} />);
    kies(1, 2);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Ontgrendelen" })));
    expect(screen.getByRole("status").textContent).toBe("Verbind minstens 4 punten.");
  });
});

describe.each([
  ["CSS", TypeCss],
  ["Tailwind", TypeTw],
])("TypingBubble (%s)", (_, M) => {
  it("toont puntjes en daarna het bericht", () => {
    const { rerender, container } = render(<M.TypingBubble typing>Over 5 minuten</M.TypingBubble>);
    expect(screen.getByRole("img", { name: "Aan het typen…" })).toBeTruthy();
    expect(container.textContent).not.toContain("Over 5 minuten");
    rerender(<M.TypingBubble side="me">Over 5 minuten</M.TypingBubble>);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.textContent).toBe("Over 5 minuten");
    expect(container.firstElementChild!.getAttribute("data-side")).toBe("me");
  });
});
