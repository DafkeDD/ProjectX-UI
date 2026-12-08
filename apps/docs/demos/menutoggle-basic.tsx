"use client";
import { MenuToggle, type MenuToggleVariant } from "@projectx/ui";

const STIJLEN: MenuToggleVariant[] = ["cross", "spin", "arrow", "squeeze", "minus", "stagger"];

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 80px)", gap: 24, justifyItems: "center" }}>
      {STIJLEN.map((v, i) => (
        <div key={v} style={{ display: "grid", justifyItems: "center", gap: 4 }}>
          <span style={{ fontSize: 12, color: "var(--text-3)" }}>{i + 1}</span>
          <MenuToggle variant={v} size="lg" label={`Menu (${v})`} />
          <span style={{ fontSize: 12, color: "var(--text-2)" }}>{v}</span>
        </div>
      ))}
    </div>
  );
}
