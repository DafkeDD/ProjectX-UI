"use client";
import { ActivityRings } from "@projectx/ui";

export default function Demo() {
  return (
    <ActivityRings
      size={180}
      rings={[
        { label: "Bewegen", value: 434, goal: 500, unit: "kcal", tone: "red" },
        { label: "Sporten", value: 38, goal: 30, unit: "min", tone: "green" },
        { label: "Stappen", value: 7412, goal: 10000, tone: "blue" },
      ]}
    >
      <strong style={{ fontSize: 20, color: "var(--text)" }}>87%</strong>
      <span style={{ fontSize: 11 }}>van je doel</span>
    </ActivityRings>
  );
}
