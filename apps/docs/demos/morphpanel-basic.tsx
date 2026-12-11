"use client";
import { useState } from "react";
import { Icon, MorphPanel, Text } from "@projectx/ui";

export default function Demo() {
  const [gekozen, setGekozen] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const kies = (wat: string) => {
    setGekozen(wat);
    setOpen(false);
  };
  return (
    <div style={{ minHeight: 230, display: "grid", justifyItems: "center", alignContent: "start", gap: 14, paddingTop: 10 }}>
      <MorphPanel label="Nieuw" title="Maken" open={open} onOpenChange={setOpen}>
        <button type="button" onClick={() => kies("Notitie")}>
          <Icon name="edit" size={16} /> Notitie
        </button>
        <button type="button" onClick={() => kies("Foto")}>
          <Icon name="camera" size={16} /> Foto
        </button>
        <button type="button" onClick={() => kies("Afspraak")}>
          <Icon name="calendar" size={16} /> Afspraak
        </button>
      </MorphPanel>
      <Text variant="small" tone="muted" aria-live="polite">
        {gekozen ? `Gekozen: ${gekozen}` : "Klik op Nieuw."}
      </Text>
    </div>
  );
}
