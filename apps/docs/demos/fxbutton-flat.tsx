"use client";
import { FxButton, Text, type FxEffect } from "@projectx/ui";

const KNOPPEN: Array<{ effect: FxEffect; label: string; naam: string; tone?: "accent" | "violet" | "sunset" }> = [
  { effect: "ripple", label: "Afspelen", naam: "Rimpel", tone: "violet" },
  { effect: "glow", label: "Versturen", naam: "Halo" },
  { effect: "slide", label: "Meer weten", naam: "Vullen" },
  { effect: "press", label: "Downloaden", naam: "Indrukken", tone: "violet" },
  { effect: "float", label: "Leuk", naam: "Zweven", tone: "sunset" },
  { effect: "border", label: "Aan de slag", naam: "Rand", tone: "sunset" },
  { effect: "liquid", label: "Uploaden", naam: "Vloeistof" },
  { effect: "dash", label: "Elektrisch", naam: "Lopende rand", tone: "violet" },
  { effect: "burst", label: "Vind ik leuk", naam: "Burst", tone: "sunset" },
];

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 18 }}>
      {KNOPPEN.map((knop, i) => (
        <div key={knop.effect} style={{ display: "grid", justifyItems: "center", gap: 10, padding: "18px 8px" }}>
          <FxButton effect={knop.effect} tone={knop.tone}>
            {knop.label}
          </FxButton>
          <Text variant="small" tone="muted">
            {i + 1}. {knop.naam}
          </Text>
        </div>
      ))}
    </div>
  );
}
