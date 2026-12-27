/** Labels voor de volgende release: alleen de componenten van video-reeks 13 staan op nieuw. */
import { describe, expect, it } from "vitest";

export const REEKS_13 = ["card-flip", "equalizer", "float-field", "play-pause", "tiny-loader", "view-toggle",
  "jelly-slider", "password-gate", "password-morph", "upload-buddy",
  "leave-planner", "render-ring", "pay-card",
  "task-stack", "funnel-chart", "workload-grid", "gantt-chart"];

describe("Labels voor reeks 13", () => {
  it("alleen de componenten van reeks 13 staan op nieuw, niets op bijgewerkt", async () => {
    const { COMPONENTS } = await import("../../apps/docs/content/catalog");
    expect(COMPONENTS.filter((c) => c.isNew).map((c) => c.slug).sort()).toEqual([...REEKS_13].sort());
    expect(COMPONENTS.filter((c) => c.isUpdated)).toEqual([]);
    expect(COMPONENTS.flatMap((c) => c.demos).filter((d) => d.isNew || d.isUpdated)).toEqual([]);
  });
});
