"use client";
import { LeavePlanner } from "@projectx/ui";

const FEESTDAGEN = [
  { date: "2026-09-29", label: "Teamdag" },
  { date: "2026-09-30", label: "Studio dicht" },
  { date: "2026-10-01", label: "Studio dicht" },
];

export default function Demo() {
  return (
    <LeavePlanner
      defaultMonth={new Date(2026, 8, 1)}
      months={2}
      holidays={FEESTDAGEN}
      balance={14}
      onBook={() => new Promise<void>((r) => setTimeout(r, 400))}
    />
  );
}
