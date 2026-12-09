"use client";
import { useState } from "react";
import { Button, Icon, UndoCountdown } from "@projectx/ui";

const BESTANDEN = ["Offerte-2026.pdf", "Logo-definitief.svg", "Notities.md"];

export default function Demo() {
  const [ronde, setRonde] = useState(0);
  return (
    <div style={{ display: "grid", gap: 8, width: 320 }}>
      {BESTANDEN.map((b) => (
        <UndoCountdown key={`${ronde}-${b}`} label={b} icon={<Icon name="file" size={16} />} />
      ))}
      <Button variant="ghost" size="sm" onClick={() => setRonde((r) => r + 1)}>
        Alles terugzetten
      </Button>
    </div>
  );
}
