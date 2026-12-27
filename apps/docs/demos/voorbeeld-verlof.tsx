"use client";
import * as React from "react";
import { Avatar, Badge, LeavePlanner, type LeaveRange } from "@projectx/ui";

const FEESTDAGEN = [
  { date: "2026-09-29", label: "Teamdag" },
  { date: "2026-09-30", label: "Studio dicht" },
  { date: "2026-10-01", label: "Studio dicht" },
  { date: "2026-11-01", label: "Allerheiligen" },
  { date: "2026-11-11", label: "Wapenstilstand" },
];

const TEAM = [
  { naam: "Maya Okafor", weg: "21 – 25 sep" },
  { naam: "Jonas Berg", weg: "5 – 9 okt" },
  { naam: "Priya Shah", weg: "—" },
];

export default function Demo() {
  const [geboekt, setGeboekt] = React.useState<{ range: LeaveRange; dagen: number }[]>([]);
  const saldo = 14 - geboekt.reduce((s, g) => s + g.dagen, 0);
  return (
    <div style={{ display: "grid", gap: 20, width: "100%" }}>
      <LeavePlanner
        defaultMonth={new Date(2026, 8, 1)}
        months={2}
        holidays={FEESTDAGEN}
        balance={saldo}
        onBook={(range, dagen) => new Promise<void>((r) => setTimeout(() => { setGeboekt((g) => [...g, { range, dagen }]); r(); }, 500))}
        style={{ maxWidth: "none" }}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, alignItems: "start" }}>
        <section style={{ display: "grid", gap: 10, padding: 18, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)" }}>
          <strong>Mijn saldo</strong>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: 32, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{saldo}</span>
            <span style={{ color: "var(--text-3)", fontSize: 13 }}>van 20 dagen over</span>
          </div>
          <div style={{ height: 8, borderRadius: 99, background: "var(--surface-3)", overflow: "hidden" }}>
            <div style={{ width: `${(saldo / 20) * 100}%`, height: "100%", background: "var(--accent)", transition: "width .4s var(--ease-out)" }} />
          </div>
          {geboekt.length ? (
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
              {geboekt.map((g, i) => (
                <li key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span>{g.range.start} → {g.range.end}</span>
                  <Badge tone="green">{g.dagen} dagen</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <span style={{ fontSize: 13, color: "var(--text-3)" }}>Nog niets geboekt. Tip: rond de studiosluiting kost een week maar 4 dagen.</span>
          )}
        </section>
        <section style={{ display: "grid", gap: 10, padding: 18, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)" }}>
          <strong>Wie is er weg?</strong>
          {TEAM.map((p) => (
            <div key={p.naam} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5 }}>
              <Avatar name={p.naam} size={28} />
              <span style={{ flex: 1 }}>{p.naam}</span>
              <span style={{ color: "var(--text-3)" }}>{p.weg}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
