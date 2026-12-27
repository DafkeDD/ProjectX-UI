"use client";
import { PlayPause } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
      <PlayPause size="lg" />
      <PlayPause defaultPlaying />
      <PlayPause variant="soft" />
      <PlayPause variant="ghost" size="sm" />
    </div>
  );
}
