"use client";
import { Card, CardContent, SleepChart, type SleepSegment } from "@projectx/ui";

// Een nacht van 23:04 tot 07:09, in stukken van een paar minuten tot een half uur.
const NACHT: SleepSegment[] = [
  { stage: "awake", minutes: 9 }, { stage: "light", minutes: 22 }, { stage: "deep", minutes: 38 },
  { stage: "light", minutes: 18 }, { stage: "rem", minutes: 14 }, { stage: "light", minutes: 26 },
  { stage: "deep", minutes: 32 }, { stage: "light", minutes: 21 }, { stage: "rem", minutes: 22 },
  { stage: "awake", minutes: 4 }, { stage: "light", minutes: 34 }, { stage: "deep", minutes: 24 },
  { stage: "light", minutes: 27 }, { stage: "rem", minutes: 28 }, { stage: "light", minutes: 31 },
  { stage: "deep", minutes: 18 }, { stage: "light", minutes: 25 }, { stage: "rem", minutes: 33 },
  { stage: "awake", minutes: 5 }, { stage: "light", minutes: 29 }, { stage: "rem", minutes: 18 },
  { stage: "awake", minutes: 7 },
];

export default function Demo() {
  return (
    <Card style={{ width: "100%", maxWidth: 640 }}>
      <CardContent>
        <p style={{ margin: "0 0 2px", fontWeight: 650 }}>Fasen door de nacht</p>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--text-3)" }}>Gisteren · 23:04 tot 07:09</p>
        <SleepChart segments={NACHT} start="23:04" />
      </CardContent>
    </Card>
  );
}
