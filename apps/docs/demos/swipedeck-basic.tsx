"use client";
import { Icon, SwipeDeck, type IconName } from "@projectx/ui";

const STUKKEN: Array<{ id: string; reeks: string; naam: string; icoon: IconName; kleur: string }> = [
  { id: "1", reeks: "Lounge · Ed. 01", naam: "Velo-fauteuil", icoon: "home", kleur: "var(--amber)" },
  { id: "2", reeks: "Lounge · Ed. 02", naam: "Karoo-leunstoel", icoon: "sparkles", kleur: "var(--blue)" },
  { id: "3", reeks: "Lounge · Ed. 03", naam: "Monoliet-daybed", icoon: "layers", kleur: "var(--green)" },
  { id: "4", reeks: "Dining · Ed. 01", naam: "Travertijn-bijzettafel", icoon: "box", kleur: "var(--violet)" },
];

export default function Demo() {
  return (
    <SwipeDeck
      cards={STUKKEN.map((s, i) => ({
        id: s.id,
        label: s.naam,
        content: (
          <div style={{ display: "grid", gap: 12, padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-3)", fontVariantNumeric: "tabular-nums" }}>
              <span>{s.reeks}</span>
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div
              style={{
                display: "grid",
                placeItems: "center",
                aspectRatio: "4 / 3.4",
                borderRadius: "var(--r-lg)",
                background: `color-mix(in oklab, ${s.kleur} 16%, var(--surface-2))`,
                color: s.kleur,
              }}
            >
              <Icon name={s.icoon} size={56} />
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <strong style={{ fontSize: 15 }}>{s.naam}</strong>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--text-2)" }}>
                Details <Icon name="arrowRight" size={13} />
              </span>
            </div>
          </div>
        ),
      }))}
    />
  );
}
