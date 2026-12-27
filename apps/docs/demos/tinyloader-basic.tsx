"use client";
import { TinyLoader, TINY_LOADER_GROUPS, type TinyLoaderVariant } from "@projectx/ui";

const NAMEN: Record<string, string> = { loaders: "Laden", dots: "Puntjes", pulses: "Pulsen", bounce: "Stuiteren", signals: "Signalen" };
const TONEN = ["accent", "blue", "green", "amber", "red", "violet"] as const;

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 560 }}>
      {Object.entries(TINY_LOADER_GROUPS).map(([groep, varianten], g) => (
        <section key={groep} style={{ display: "grid", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)" }}>{NAMEN[groep]}</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(58px, 1fr))", gap: 8 }}>
            {(varianten as readonly TinyLoaderVariant[]).map((v, i) => (
              <div key={v} style={{ display: "grid", justifyItems: "center", gap: 6, padding: "10px 4px 8px", border: "1px solid var(--border)", borderRadius: "var(--r-md)", background: "var(--surface)" }}>
                <TinyLoader variant={v} tone={TONEN[(g + i) % TONEN.length]} label={v} />
                <span style={{ fontSize: 10.5, color: "var(--text-3)" }}>{v}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
