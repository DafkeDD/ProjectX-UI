"use client";
import { useState } from "react";
import { PullToRefresh } from "@projectx/ui";

const BERICHTEN = ["Factuur december", "Nieuwe reactie op je ontwerp", "Teamoverleg om 14u", "Je pakket is onderweg", "Wekelijks overzicht"];

export default function Demo() {
  const [lijst, setLijst] = useState(BERICHTEN.slice(1));
  const [n, setN] = useState(0);
  return (
    <PullToRefresh
      style={{ width: 300, height: 260 }}
      onRefresh={() =>
        new Promise<void>((klaar) =>
          setTimeout(() => {
            setLijst((l) => [`Nieuw bericht ${n + 1}`, ...l]);
            setN((x) => x + 1);
            klaar();
          }, 1200)
        )
      }
    >
      <ul style={{ listStyle: "none", margin: 0, padding: 8, display: "grid", gap: 6 }}>
        {lijst.map((b) => (
          <li key={b} style={{ padding: "10px 12px", borderRadius: "var(--r-md)", background: "var(--surface-2)", fontSize: "var(--fs-sm)" }}>
            {b}
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
