"use client";
import { useState } from "react";
import { Button, StreakCounter } from "@projectx/ui";

export default function Demo() {
  const [dagen, setDagen] = useState(4);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 18 }}>
      <StreakCounter count={dagen} />
      <div style={{ display: "flex", gap: 8 }}>
        <Button onClick={() => setDagen((d) => d + 1)}>Dag voltooid</Button>
        <Button variant="ghost" onClick={() => setDagen(0)}>Reeks kwijt</Button>
      </div>
    </div>
  );
}
