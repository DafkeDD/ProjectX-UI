"use client";
import { useState } from "react";
import { BatteryCharge, Button } from "@projectx/ui";

export default function Demo() {
  const [waarde, setWaarde] = useState(15);
  const [laadt, setLaadt] = useState(false);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <BatteryCharge size="lg" value={waarde} charging={laadt} />
        <BatteryCharge size="sm" value={waarde} charging={laadt} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <Button onClick={() => { setLaadt(true); setWaarde(100); }}>Opladen</Button>
        <Button variant="secondary" onClick={() => { setLaadt(false); setWaarde(15); }}>Ontladen</Button>
      </div>
    </div>
  );
}
