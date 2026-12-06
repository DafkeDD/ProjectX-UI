"use client";
import { VolumeControl } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 28, width: "100%", maxWidth: 280, paddingTop: 16 }}>
      <VolumeControl defaultValue={56} />
      <VolumeControl tone="violet" label="Muziek" defaultValue={100} />
      <VolumeControl tone="accent" label="Meldingen" defaultValue={0} />
    </div>
  );
}
