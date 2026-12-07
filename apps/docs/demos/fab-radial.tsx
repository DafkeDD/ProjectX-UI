"use client";
import { useState } from "react";
import { Icon, SpeedDial, SpeedDialAction, Text } from "@projectx/ui";

const ACTIES = [
  { label: "Foto", icon: "camera" },
  { label: "Afbeelding", icon: "image" },
  { label: "Geluid", icon: "volume" },
  { label: "Notitie", icon: "edit" },
  { label: "Video", icon: "video" },
  { label: "Locatie", icon: "mapPin" },
] as const;

export default function Demo() {
  const [gekozen, setGekozen] = useState<string>();

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 18, padding: "96px 0 70px" }}>
      <SpeedDial position="static" layout="radial" label="Iets toevoegen">
        {ACTIES.map((actie) => (
          <SpeedDialAction
            key={actie.label}
            icon={<Icon name={actie.icon} />}
            label={actie.label}
            onClick={() => setGekozen(actie.label)}
          />
        ))}
      </SpeedDial>
      <Text variant="small" tone="muted" style={{ marginTop: 96 }}>
        {gekozen ? `Gekozen: ${gekozen}` : "Klik de knop: zes acties waaieren rondom open."}
      </Text>
    </div>
  );
}
