"use client";
import { LiveSearch } from "@projectx/ui";

const ITEMS = ["Vloeibaar glas", "Glasplaat", "Gerookt glas", "Spiegel", "Kristal", "Glazen tafel", "Lamp"];

export default function Demo() {
  return (
    <div style={{ paddingTop: 30, width: "100%", display: "flex", justifyContent: "center" }}>
      <LiveSearch items={ITEMS} placeholder="Zoek materiaal" />
    </div>
  );
}
