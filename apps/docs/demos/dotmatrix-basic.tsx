"use client";
import { DotMatrix } from "@projectx/ui";

const LIJNEN = ["Abonnementen", "Licenties", "Diensten"];
const MAANDEN = [
  { naam: "September", zaad: 3 },
  { naam: "Oktober", zaad: 7 },
  { naam: "November", zaad: 11 },
];

// Vaste "willekeurige" cijfers, zodat de demo altijd hetzelfde toont.
function reeks(zaad: number) {
  let x = zaad;
  return Array.from({ length: 31 * 3 }, () => {
    x = (x * 9301 + 49297) % 233280;
    return Math.round((x / 233280) * 1200);
  });
}

const euro = (v: number) => `€ ${v.toLocaleString("nl-BE")}`;

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 16, padding: 18, borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: "var(--surface)" }}>
      <strong style={{ fontSize: 14 }}>Verkoop per dag</strong>
      {MAANDEN.map((m) => {
        const data = reeks(m.zaad);
        return (
          <div key={m.naam} style={{ display: "grid", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
              <span style={{ color: "var(--text-2)" }}>{m.naam}</span>
              <span style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{euro(data.reduce((a, b) => a + b, 0))}</span>
            </div>
            <DotMatrix
              label={`Verkoop ${m.naam}`}
              data={data}
              columns={31}
              format={euro}
              itemLabel={(i) => `${LIJNEN[Math.floor(i / 31)]}, ${i % 31 + 1} ${m.naam.toLowerCase()}`}
            />
          </div>
        );
      })}
    </div>
  );
}
