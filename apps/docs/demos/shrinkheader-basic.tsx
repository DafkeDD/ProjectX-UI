"use client";
import { useRef } from "react";
import { Avatar, Button, Icon, ShrinkHeader, Text } from "@projectx/ui";

const BERICHTEN = ["Sam Wouters", "Lien Peeters", "Noor Janssens", "Jens Maes", "Emma Claes", "Ruben Wouters", "Fien Jacobs", "Arne Willems", "Lotte Mertens", "Milan De Smet"];

export default function Demo() {
  const paneel = useRef<HTMLDivElement>(null);
  return (
    <div ref={paneel} tabIndex={0} aria-label="Berichtenlijst" style={{ height: 380, maxWidth: 420, margin: "0 auto", overflowY: "auto", borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: "var(--surface)" }}>
      <ShrinkHeader
        title="Berichten"
        eyebrow="Woensdag 10 december"
        target={paneel}
        actions={<Button size="sm" variant="ghost" aria-label="Nieuw bericht" icon={<Icon name="edit" />} />}
      />
      <div style={{ display: "grid", gap: 2, padding: "4px 8px 12px" }}>
        {BERICHTEN.map((naam, i) => (
          <div key={naam} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 8px", borderRadius: "var(--r-md)" }}>
            <Avatar name={naam} size={36} />
            <div style={{ minWidth: 0 }}>
              <Text variant="small" weight="semibold">
                {naam}
              </Text>
              <Text variant="small" tone="muted">
                {i % 2 ? "Prima, tot morgen!" : "Heb je de nieuwe versie al gezien?"}
              </Text>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
