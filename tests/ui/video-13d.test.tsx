/** Video-reeks 13, deel D: TaskStack, FunnelChart, WorkloadGrid en GanttChart. */
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import * as TsCss from "../../packages/ui/src/components/task-stack";
import * as TsTw from "../../packages/ui/src/tailwind/task-stack";
import * as FnCss from "../../packages/ui/src/components/funnel-chart";
import * as FnTw from "../../packages/ui/src/tailwind/funnel-chart";
import * as WlCss from "../../packages/ui/src/components/workload-grid";
import * as WlTw from "../../packages/ui/src/tailwind/workload-grid";
import * as GtCss from "../../packages/ui/src/components/gantt-chart";
import * as GtTw from "../../packages/ui/src/tailwind/gantt-chart";

const STAPPEN = [
  { id: "a", label: "Klonen", duration: 4 },
  { id: "b", label: "Installeren", duration: 9 },
  { id: "c", label: "Bouwen", duration: 11 },
  { id: "d", label: "Uitrollen", duration: 6 },
];

describe.each([["CSS", TsCss], ["Tailwind", TsTw]])("TaskStack (%s)", (_, M) => {
  it("toont de lopende stap groot en klapt open als alles klaar is", () => {
    const { rerender } = render(<M.TaskStack steps={STAPPEN} active={2} elapsed={3} log="42 pagina's" />);
    const huidig = screen.getByText("Bouwen").closest("li")!;
    expect(huidig.getAttribute("aria-current")).toBe("step");
    expect(screen.getByText("3s")).toBeTruthy();
    expect(screen.getByText("42 pagina's")).toBeTruthy();
    expect(screen.queryByText("Uitrollen")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Alle stappen tonen" }));
    expect(screen.getByText("Uitrollen")).toBeTruthy();
    rerender(<M.TaskStack steps={STAPPEN} active={4} doneLabel="Online" />);
    expect(screen.getByRole("status").textContent).toContain("Online");
    expect(screen.getByRole("status").textContent).toContain("30s");
    expect(screen.getAllByRole("listitem").length).toBe(4);
  });
  it("toont een mislukte stap", () => {
    render(<M.TaskStack steps={STAPPEN} active={1} error />);
    expect(screen.getByText("Mislukt")).toBeTruthy();
  });
});

describe.each([["CSS", FnCss], ["Tailwind", FnTw]])("FunnelChart (%s)", (_, M) => {
  it("rekent doorstroom uit en selecteert een stap", () => {
    const onSelect = vi.fn();
    render(<M.FunnelChart label="Trechter" onSelect={onSelect} stages={[{ label: "Lead", value: 200 }, { label: "Voorstel", value: 50 }, { label: "Gewonnen", value: 10 }]} />);
    expect(screen.getByRole("list", { name: "Trechter" })).toBeTruthy();
    expect(screen.getByText("↓ 25%")).toBeTruthy();
    expect(screen.getByText("↓ 20%")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Voorstel/ }));
    expect(onSelect).toHaveBeenCalledWith({ label: "Voorstel", value: 50 }, 1);
  });
});

describe.each([["CSS", WlCss], ["Tailwind", WlTw]])("WorkloadGrid (%s)", (_, M) => {
  const MENSEN = [
    { id: "m", name: "Maya", hours: [0, 2, 8] },
    { id: "j", name: "Jonas", hours: [9, 5, 4], capacity: 8 },
  ];
  it("kleurt naar belasting en loopt met pijltjes", () => {
    const onSelect = vi.fn();
    render(<M.WorkloadGrid people={MENSEN} days={["ma", "di", "wo"]} onSelect={onSelect} />);
    const vrij = screen.getByRole("button", { name: "Maya, ma: 0 van 8 uur" });
    expect(vrij.getAttribute("data-level")).toBe("free");
    expect(vrij.tabIndex).toBe(0);
    expect(screen.getByRole("button", { name: "Maya, wo: 8 van 8 uur" }).getAttribute("data-level")).toBe("full");
    const over = screen.getByRole("button", { name: "Jonas, ma: 9 van 8 uur" });
    expect(over.getAttribute("data-level")).toBe("over");
    vrij.focus();
    fireEvent.keyDown(vrij, { key: "ArrowDown" });
    expect(document.activeElement).toBe(over);
    fireEvent.keyDown(over, { key: "ArrowRight" });
    expect((document.activeElement as HTMLElement).getAttribute("aria-label")).toBe("Jonas, di: 5 van 8 uur");
    fireEvent.click(over);
    expect(onSelect).toHaveBeenCalledWith({ person: MENSEN[1], day: 0, hours: 9 });
  });
});

describe.each([["CSS", GtCss], ["Tailwind", GtTw]])("GanttChart (%s)", (_, M) => {
  const TAKEN = [
    { id: "a", label: "Logo", start: 0, length: 3 },
    { id: "b", label: "Huisstijl", start: 3, length: 2, after: "a" },
    { id: "c", label: "Website", start: 5, length: 3, after: "b" },
  ];
  it("cascadeGantt schuift afhankelijke taken op", () => {
    const uit = M.cascadeGantt([{ ...TAKEN[0], start: 2 }, TAKEN[1], TAKEN[2]]);
    expect(uit.map((t) => t.start)).toEqual([2, 5, 7]);
  });
  it("pijltjes verschuiven een taak en de volgende volgt; Shift verandert de lengte", () => {
    const onTasksChange = vi.fn();
    render(<M.GanttChart startDate={new Date(2027, 0, 4)} days={14} defaultTasks={TAKEN} onTasksChange={onTasksChange} />);
    const logo = screen.getByRole("button", { name: /^Logo,/ });
    fireEvent.keyDown(logo, { key: "ArrowRight" });
    expect(onTasksChange.mock.calls.at(-1)![0].map((t: { start: number }) => t.start)).toEqual([1, 4, 6]);
    fireEvent.keyDown(screen.getByRole("button", { name: /^Logo,/ }), { key: "ArrowRight", shiftKey: true });
    const laatst = onTasksChange.mock.calls.at(-1)![0];
    expect(laatst[0].length).toBe(4);
    expect(laatst.map((t: { start: number }) => t.start)).toEqual([1, 5, 7]);
    expect(screen.getByRole("button", { name: /^Logo,/ }).getAttribute("aria-label")).toMatch(/^Logo, 5 jan\.? t\/m 8 jan\.?$/);
  });
  it("readOnly schakelt de balken uit", () => {
    render(<M.GanttChart startDate={new Date(2027, 0, 4)} days={7} defaultTasks={TAKEN.slice(0, 1)} readOnly />);
    expect((screen.getByRole("button", { name: /^Logo,/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});
