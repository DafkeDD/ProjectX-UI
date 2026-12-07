"use client";
import { useState } from "react";
import { DatePriceStrip, type DatePriceItem } from "@projectx/ui";

const DAGEN = ["zo", "ma", "di", "wo", "do", "vr", "za"];
const PRIJS = [673, 599, 691, 674, 566, 612, null, 702, 588, 640, 655, 719, 590, 610];

function reeks(start: number): DatePriceItem[] {
  return Array.from({ length: 7 }, (_, i) => {
    const dag = start + i;
    const datum = new Date(2026, 11, dag);
    return { value: `2026-12-${String(dag).padStart(2, "0")}`, label: `${DAGEN[datum.getDay()]} ${datum.getDate()}`, price: PRIJS[(dag - 14) % PRIJS.length] };
  });
}

export default function Demo() {
  const [start, setStart] = useState(14);
  const [dag, setDag] = useState("2026-12-18");
  return (
    <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 720 }}>
      <DatePriceStrip
        items={reeks(start)}
        value={dag}
        onValueChange={setDag}
        onPrevious={start > 14 ? () => setStart((s) => s - 7) : undefined}
        onNext={start < 21 ? () => setStart((s) => s + 7) : undefined}
      />
      <p style={{ fontSize: 13, color: "var(--text-2)", textAlign: "center" }}>Gekozen vertrekdag: {dag}</p>
    </div>
  );
}
