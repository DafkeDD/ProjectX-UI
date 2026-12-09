"use client";
import { useState } from "react";
import { Button, NotificationBell } from "@projectx/ui";

export default function Demo() {
  const [aantal, setAantal] = useState(0);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
      <NotificationBell size="lg" count={aantal} onClick={() => setAantal(0)} />
      <NotificationBell count={aantal} />
      <NotificationBell size="sm" count={aantal * 40} />
      <div style={{ display: "flex", gap: 8 }}>
        <Button onClick={() => setAantal((a) => a + 1)}>Nieuwe melding</Button>
        <Button variant="secondary" onClick={() => setAantal(0)}>Alles gelezen</Button>
      </div>
    </div>
  );
}
