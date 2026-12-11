"use client";
import * as React from "react";
import { MapPin } from "@projectx/ui";

export default function Demo() {
  const [pos, setPos] = React.useState({ x: 52, y: 58 });
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 440 }}>
      <MapPin value={pos} onChange={setPos} label="Ophalen hier" />
      <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-3)", textAlign: "center" }}>
        Pin op {pos.x}% × {pos.y}%. Klik ergens op de kaart.
      </p>
    </div>
  );
}
