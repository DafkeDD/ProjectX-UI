"use client";
import { ActivityRings } from "@projectx/ui";

const RINGEN = [
  { label: "Slaap", value: 7.4, goal: 8, tone: "violet" as const },
  { label: "Water", value: 5, goal: 8, tone: "blue" as const },
];

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
      <ActivityRings rings={RINGEN} size={64} thickness={8} gap={3} legend={false} />
      <ActivityRings rings={RINGEN} size={96} thickness={11} legend={false} />
      <ActivityRings rings={[{ label: "Gereedheid", value: 81, goal: 100, tone: "accent" }]} size={96} thickness={9} legend={false}>
        <strong style={{ fontSize: 22, color: "var(--text)" }}>81</strong>
      </ActivityRings>
    </div>
  );
}
