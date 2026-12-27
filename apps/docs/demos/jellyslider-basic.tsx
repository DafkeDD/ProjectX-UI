"use client";
import * as React from "react";
import { JellySlider } from "@projectx/ui";

export default function Demo() {
  const [v, setV] = React.useState(48);
  return (
    <div style={{ display: "grid", gap: 18, width: "100%", maxWidth: 340, justifyItems: "center" }}>
      <JellySlider label="Helderheid" value={v} onValueChange={setV} />
      <JellySlider label="Temperatuur" defaultValue={21} min={16} max={28} step={0.5} format={(n) => `${n.toFixed(1)}°`} />
    </div>
  );
}
