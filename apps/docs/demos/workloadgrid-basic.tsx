"use client";
import * as React from "react";
import { WorkloadGrid, type WorkloadCell } from "@projectx/ui";

const DAGEN = ["ma 11", "di 12", "wo 13", "do 14", "vr 15"];
const MENSEN = [
  { id: "maya", name: "Maya Okafor", role: "Product", hours: [4, 6.5, 6, 8, 3] },
  { id: "jonas", name: "Jonas Berg", role: "Design", hours: [6.8, 9.5, 8, 6.8, 6.8] },
  { id: "priya", name: "Priya Shah", role: "Ontwikkeling", hours: [5.2, 5.2, 0, 5.2, 4] },
  { id: "tomas", name: "Tomás Ruiz", role: "Ontwikkeling", hours: [2.4, 2.4, 3.2, 3.2, 5.6], capacity: 6 },
];

export default function Demo() {
  const [cel, setCel] = React.useState<WorkloadCell | null>(null);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 560 }}>
      <WorkloadGrid people={MENSEN} days={DAGEN} selected={cel ? { person: cel.person.id, day: cel.day } : null} onSelect={setCel} />
      <span style={{ fontSize: 13, color: "var(--text-2)", minHeight: 20 }}>
        {cel ? `${cel.person.name} heeft op ${DAGEN[cel.day]} ${cel.hours} uur ingepland.` : "Klik een vakje voor details."}
      </span>
    </div>
  );
}
