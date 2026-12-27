"use client";
import * as React from "react";
import { Equalizer, PlayPause } from "@projectx/ui";

export default function Demo() {
  const [aan, setAan] = React.useState(true);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap", justifyContent: "center" }}>
      <PlayPause size="sm" variant="soft" playing={aan} onPlayingChange={setAan} />
      <Equalizer playing={aan} size="sm" />
      <Equalizer playing={aan} />
      <Equalizer playing={aan} size="lg" bars={7} style={{ color: "var(--green)" }} />
    </div>
  );
}
