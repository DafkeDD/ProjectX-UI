"use client";
import { useState } from "react";
import { FoldMenu } from "@projectx/ui";

const ITEMS = [
  { value: "design", label: "Design", color: "var(--violet)", meta: 24 },
  { value: "motion", label: "Motion", color: "var(--blue)", meta: 12 },
  { value: "code", label: "Code", color: "var(--green)", meta: 38 },
  { value: "geluid", label: "Geluid", color: "var(--amber)", meta: 5 },
];

export default function Demo() {
  const [keuze, setKeuze] = useState("design");
  return (
    <div style={{ minHeight: 240, width: "100%", display: "grid", justifyItems: "center", alignContent: "start", paddingTop: 10 }}>
      <FoldMenu label="Categorieën" items={ITEMS} value={keuze} onSelect={setKeuze} />
    </div>
  );
}
