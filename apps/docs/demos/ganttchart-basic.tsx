"use client";
import { GanttChart } from "@projectx/ui";

export default function Demo() {
  return (
    <GanttChart
      startDate={new Date(2027, 0, 4)}
      days={21}
      today={8}
      defaultTasks={[
        { id: "brief", label: "Briefing", group: "Café rebrand", start: 0, length: 2, tone: "violet", progress: 1 },
        { id: "logo", label: "Logo uitwerken", group: "Café rebrand", start: 2, length: 4, tone: "amber", after: "brief", progress: 0.6 },
        { id: "huis", label: "Huisstijl", group: "Café rebrand", start: 6, length: 4, tone: "green", after: "logo" },
        { id: "web", label: "Website", group: "Café rebrand", start: 10, length: 6, tone: "blue", after: "huis" },
        { id: "foto", label: "Fotoshoot", group: "Marketing", start: 9, length: 2, tone: "red" },
      ]}
    />
  );
}
