"use client";
import { useState } from "react";
import { Icon, ScrollSnap, Text } from "@projectx/ui";

const STAPPEN = [
  { titel: "Plan", tekst: "Bepaal wat je wil bereiken.", icon: "target" },
  { titel: "Bouw", tekst: "Maak het in kleine stukjes.", icon: "code" },
  { titel: "Lever", tekst: "Zet het online en meet.", icon: "send" },
  { titel: "Leer", tekst: "Kijk wat werkte en begin opnieuw.", icon: "refresh" },
] as const;

export default function Demo() {
  const [nu, setNu] = useState(0);
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "center" }}>
      <div style={{ height: 340, width: "100%", maxWidth: 360, borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: "var(--surface)" }}>
        <ScrollSnap aria-label="Werkwijze" onIndexChange={setNu} dotLabel="Stap {n}">
          {STAPPEN.map((s, i) => (
            <div key={s.titel} style={{ height: "100%", padding: 18, boxSizing: "border-box" }}>
              <div style={{ height: "100%", borderRadius: "var(--r-lg)", background: i % 2 ? "var(--surface-2)" : "var(--accent-tint-2)", padding: 22, display: "grid", alignContent: "end", gap: 4, boxSizing: "border-box" }}>
                <Icon name={s.icon} size={22} />
                <span style={{ fontSize: 44, fontWeight: 750, lineHeight: 1 }}>{i + 1}</span>
                <Text weight="semibold">{s.titel}</Text>
                <Text variant="small" tone="muted">
                  {s.tekst}
                </Text>
              </div>
            </div>
          ))}
        </ScrollSnap>
      </div>
      <Text variant="small" tone="muted" aria-live="polite">
        Stap {nu + 1} van {STAPPEN.length}
      </Text>
    </div>
  );
}
