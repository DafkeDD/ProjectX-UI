"use client";
import { Icon, StackCards, Text } from "@projectx/ui";

const KAARTEN = [
  { titel: "Plannen", tekst: "Zet je doelen en deadlines op één plek.", icon: "calendar", tint: "var(--accent-tint-2)" },
  { titel: "Samenwerken", tekst: "Deel bestanden en reageer in één draad.", icon: "users", tint: "var(--surface-2)" },
  { titel: "Opvolgen", tekst: "Zie meteen wat blijft liggen.", icon: "chart", tint: "var(--surface-3)" },
  { titel: "Opleveren", tekst: "Eén klik en je klant krijgt alles.", icon: "send", tint: "var(--accent)" },
] as const;

export default function Demo() {
  return (
    <div tabIndex={0} aria-label="Functies" style={{ height: 380, overflowY: "auto", borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: "var(--surface)", padding: 16 }}>
      <Text weight="semibold" style={{ marginBottom: 12 }}>
        Waarom ProjectX
      </Text>
      <StackCards top={4} offset={14}>
        {KAARTEN.map((k, i) => {
          const donker = i === KAARTEN.length - 1;
          return (
            <article
              key={k.titel}
              style={{ height: 200, borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: k.tint, color: donker ? "var(--accent-fg)" : "var(--text)", padding: 20, display: "grid", alignContent: "space-between", boxSizing: "border-box" }}
            >
              <Icon name={k.icon} size={22} />
              <div>
                <div style={{ fontSize: 13, opacity: 0.7 }}>0{i + 1}</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{k.titel}</div>
                <div style={{ fontSize: 13.5, opacity: 0.8 }}>{k.tekst}</div>
              </div>
            </article>
          );
        })}
      </StackCards>
      <div style={{ height: 200 }} />
    </div>
  );
}
