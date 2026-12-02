"use client";
import { GlassPanel, Icon } from "@projectx/ui";

export default function Demo() {
  return (
    <div
      style={{
        width: "100%", padding: 28, borderRadius: "var(--r-2xl)", display: "grid", gap: 16,
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        background:
          "radial-gradient(60% 80% at 15% 20%, color-mix(in srgb, var(--violet) 55%, transparent), transparent 70%)," +
          "radial-gradient(50% 70% at 85% 80%, color-mix(in srgb, var(--blue) 50%, transparent), transparent 70%)," +
          "radial-gradient(40% 60% at 70% 10%, color-mix(in srgb, var(--amber) 45%, transparent), transparent 70%), var(--surface-2)",
      }}
    >
      <GlassPanel>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 650 }}>
          <Icon name="chart" /> Omzet vandaag
        </div>
        <div style={{ fontSize: 30, fontWeight: 700, marginTop: 10, letterSpacing: "-0.03em" }}>€ 27,4k</div>
        <div style={{ fontSize: 13, color: "var(--text-3)" }}>gisteren € 18,2k</div>
      </GlassPanel>
      <GlassPanel interactive>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 650 }}>
          <Icon name="users" /> Online
        </div>
        <div style={{ fontSize: 30, fontWeight: 700, marginTop: 10, letterSpacing: "-0.03em" }}>03</div>
        <div style={{ fontSize: 13, color: "var(--text-3)" }}>verkopers actief · interactive</div>
      </GlassPanel>
    </div>
  );
}
