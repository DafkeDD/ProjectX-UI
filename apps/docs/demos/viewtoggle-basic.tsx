"use client";
import * as React from "react";
import { ViewToggle, type ViewToggleValue } from "@projectx/ui";

const BESTANDEN = ["Offerte.pdf", "Logo.svg", "Planning.xlsx", "Foto's.zip"];

export default function Demo() {
  const [weergave, setWeergave] = React.useState<ViewToggleValue>("grid");
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 420 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>Bestanden</strong>
        <ViewToggle value={weergave} onValueChange={setWeergave} />
      </div>
      <ul
        aria-label="Bestanden"
        style={{
          listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8,
          gridTemplateColumns: weergave === "grid" ? "repeat(2, 1fr)" : "1fr",
        }}
      >
        {BESTANDEN.map((b) => (
          <li
            key={b}
            style={{
              border: "1px solid var(--border)", borderRadius: "var(--r-md)", background: "var(--surface)",
              padding: weergave === "grid" ? "26px 12px" : "10px 12px", fontSize: 13.5, textAlign: weergave === "grid" ? "center" : "left",
            }}
          >
            {b}
          </li>
        ))}
      </ul>
    </div>
  );
}
