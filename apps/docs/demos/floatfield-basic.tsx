"use client";
import { FloatField } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 340 }}>
      <FloatField label="E-mailadres" type="email" hint="We sturen nooit reclame." />
      <FloatField label="Gebruikersnaam" defaultValue="dafke" error="Die naam is al bezet." />
      <FloatField label="Bedrijf" defaultValue="Dafke NV" disabled />
    </div>
  );
}
