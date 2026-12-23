"use client";
import * as React from "react";
import { Slider, SwipeDeck } from "@projectx/ui";

const KLEUREN = ["var(--accent)", "var(--blue)", "var(--amber)", "var(--violet)"];

export default function Demo() {
  const [stiffness, setStiffness] = React.useState(320);
  const [damping, setDamping] = React.useState(24);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 220px", gap: 24, alignItems: "center", width: "100%", maxWidth: 620 }}>
      <SwipeDeck
        stiffness={stiffness}
        damping={damping}
        cards={KLEUREN.map((kleur, i) => ({
          id: String(i),
          label: `Kaart ${i + 1}`,
          content: (
            <div style={{ display: "grid", placeItems: "center", aspectRatio: "3 / 4", background: `color-mix(in oklab, ${kleur} 14%, var(--surface))`, color: kleur, fontSize: 48, fontWeight: 800 }}>
              {i + 1}
            </div>
          ),
        }))}
      />
      <div style={{ display: "grid", gap: 14, padding: 14, borderRadius: "var(--r-lg)", border: "1px solid var(--border)", background: "var(--surface)" }}>
        <strong style={{ fontSize: 13 }}>Veer</strong>
        <label style={{ display: "grid", gap: 6, fontSize: 12, color: "var(--text-2)" }}>
          <span style={{ display: "flex", justifyContent: "space-between" }}>Stiffness <b>{stiffness}</b></span>
          <Slider min={80} max={800} step={10} value={stiffness} onValueChange={setStiffness} aria-label="Stiffness" />
        </label>
        <label style={{ display: "grid", gap: 6, fontSize: 12, color: "var(--text-2)" }}>
          <span style={{ display: "flex", justifyContent: "space-between" }}>Damping <b>{damping}</b></span>
          <Slider min={4} max={60} step={1} value={damping} onValueChange={setDamping} aria-label="Damping" />
        </label>
        <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>Sleep een stukje en laat los om de veer te voelen.</span>
      </div>
    </div>
  );
}
