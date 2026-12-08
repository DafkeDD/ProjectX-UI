"use client";
import { useState } from "react";
import { VelocitySlider } from "@projectx/ui";

export default function Demo() {
  const [volume, setVolume] = useState(54);
  return (
    <div style={{ width: "100%", maxWidth: 340, display: "grid", gap: 10 }}>
      <VelocitySlider value={volume} onValueChange={setVolume} aria-label="Volume" />
      <p style={{ fontSize: 13, color: "var(--text-2)", textAlign: "center" }}>Sleep snel heen en weer: het wolkje helt mee.</p>
    </div>
  );
}
