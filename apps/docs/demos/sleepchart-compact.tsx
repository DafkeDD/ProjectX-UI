"use client";
import { SleepChart } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <SleepChart
        start="00:30"
        height={120}
        summary={false}
        labels={{ awake: "Wake", rem: "REM", light: "Light", deep: "Deep" }}
        segments={[
          { stage: "light", minutes: 25 }, { stage: "deep", minutes: 50 }, { stage: "light", minutes: 30 },
          { stage: "rem", minutes: 20 }, { stage: "awake", minutes: 10 }, { stage: "light", minutes: 45 },
          { stage: "rem", minutes: 35 }, { stage: "light", minutes: 30 }, { stage: "awake", minutes: 5 },
        ]}
      />
    </div>
  );
}
