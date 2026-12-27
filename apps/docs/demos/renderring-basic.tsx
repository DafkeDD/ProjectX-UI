"use client";
import * as React from "react";
import { RenderRing } from "@projectx/ui";

const TOTAAL = 1440;
const STAPPEN = ["Scène 01 · Licht", "Scène 02 · Schaduw", "Scène 03 · Kleur", "Scène 04 · Ray tracing", "Scène 05 · Mix"];

export default function Demo() {
  const [frames, setFrames] = React.useState(0);
  const [pauze, setPauze] = React.useState(false);
  React.useEffect(() => {
    if (pauze || frames >= TOTAAL) return;
    const t = setTimeout(() => setFrames((f) => Math.min(TOTAAL, f + 24 + Math.round(Math.random() * 20))), 120);
    return () => clearTimeout(t);
  }, [frames, pauze]);
  const deel = frames / TOTAAL;
  return (
    <RenderRing
      title="Merkfilm"
      value={frames}
      total={TOTAAL}
      stage={frames ? STAPPEN[Math.min(STAPPEN.length - 1, Math.floor(deel * STAPPEN.length))] : undefined}
      fps={frames ? 27 + (frames % 17) : 0}
      secondsLeft={frames ? Math.ceil(((TOTAAL - frames) / 300) * 2) : null}
      paused={pauze}
      onPausedChange={setPauze}
      doneInfo="Klaar · 4K HDR · 1:00"
      onPlay={() => setFrames(0)}
    />
  );
}
