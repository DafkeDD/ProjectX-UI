"use client";
import * as React from "react";
import { SizeFinder } from "@projectx/ui";

export default function Demo() {
  const [gekozen, setGekozen] = React.useState<string | null>(null);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 10, width: "100%" }}>
      <SizeFinder onSubmit={(maat) => setGekozen(maat)} />
      <p style={{ margin: 0, minHeight: 18, fontSize: 12.5, color: "var(--text-3)" }}>
        {gekozen ? `Je bekijkt de collectie in maat ${gekozen}.` : "Drie antwoorden, één maat. De wijzer draait mee."}
      </p>
    </div>
  );
}
