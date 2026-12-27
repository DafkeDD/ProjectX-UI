"use client";
import * as React from "react";
import { Avatar, Badge, FunnelChart, Gauge, Kanban, type KanbanCard } from "@projectx/ui";

const euro = (n: number) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
const kort = (n: number) => (n >= 1e6 ? `€ ${(n / 1e6).toFixed(2).replace(".", ",")} M` : `€ ${Math.round(n / 1000)}k`);

type Deal = { id: string; bedrijf: string; waarde: number; eigenaar: string; dagen: number };
const BEGIN: Record<string, Deal[]> = {
  lead: [
    { id: "d1", bedrijf: "Solvane Energy", waarde: 140000, eigenaar: "Maya Okafor", dagen: 4 },
    { id: "d2", bedrijf: "Corvel Robotics", waarde: 145000, eigenaar: "Jonas Berg", dagen: 9 },
  ],
  voorstel: [
    { id: "d3", bedrijf: "Hadden Biotech", waarde: 105000, eigenaar: "Priya Shah", dagen: 12 },
    { id: "d4", bedrijf: "Tidewater Freight", waarde: 210000, eigenaar: "Maya Okafor", dagen: 6 },
  ],
  onderhandeling: [
    { id: "d5", bedrijf: "Kestrel Health", waarde: 370000, eigenaar: "Tomás Ruiz", dagen: 21 },
    { id: "d6", bedrijf: "Fenmore Retail", waarde: 195000, eigenaar: "Jonas Berg", dagen: 15 },
  ],
  gewonnen: [{ id: "d7", bedrijf: "Quintet Media", waarde: 340000, eigenaar: "Priya Shah", dagen: 0 }],
};
const KOLOMMEN = [
  { id: "lead", title: "Lead" },
  { id: "voorstel", title: "Voorstel" },
  { id: "onderhandeling", title: "Onderhandeling" },
  { id: "gewonnen", title: "Gewonnen" },
];
const QUOTA = 1200000;

function naarKaarten(d: Record<string, Deal[]>): Record<string, KanbanCard[]> {
  return Object.fromEntries(Object.entries(d).map(([k, lijst]) => [k, lijst.map((x) => ({ id: x.id, title: x.bedrijf }))]));
}

export default function Demo() {
  const [deals, setDeals] = React.useState(BEGIN);
  const alle = Object.values(deals).flat();
  const opId = new Map(alle.map((d) => [d.id, d]));
  const som = (k: string) => deals[k].reduce((s, d) => s + d.waarde, 0);
  const gewonnen = som("gewonnen");
  const pijplijn = alle.reduce((s, d) => s + d.waarde, 0);
  const stats = [
    { label: "Pijplijn", waarde: kort(pijplijn) },
    { label: "Gewonnen", waarde: kort(gewonnen) },
    { label: "Winstkans", waarde: `${Math.round((deals.gewonnen.length / alle.length) * 100)}%` },
    { label: "Gem. looptijd", waarde: "41 dagen" },
  ];
  return (
    <div style={{ display: "grid", gap: 16, width: "100%" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
        {stats.map((s) => (
          <div key={s.label} style={{ padding: "12px 14px", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", background: "var(--surface)" }}>
            <div style={{ fontSize: 12, color: "var(--text-3)" }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{s.waarde}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <section style={{ padding: 16, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)", display: "grid", gap: 10 }}>
          <strong>Trechter</strong>
          <FunnelChart
            label="Dealtrechter"
            format={kort}
            stages={[
              { label: "Lead", value: pijplijn, meta: `${alle.length} deals` },
              { label: "Voorstel", value: pijplijn - som("lead"), meta: `${alle.length - deals.lead.length} deals` },
              { label: "Onderhandeling", value: som("onderhandeling") + gewonnen, meta: `${deals.onderhandeling.length + deals.gewonnen.length} deals` },
              { label: "Gewonnen", value: gewonnen, meta: `${deals.gewonnen.length} deals` },
            ]}
          />
        </section>
        <section style={{ padding: 16, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)", display: "grid", gap: 6, justifyItems: "center" }}>
          <strong style={{ justifySelf: "start" }}>Quotum dit kwartaal</strong>
          <Gauge value={Math.min(100, Math.round((gewonnen / QUOTA) * 100))} unit="%" label={`${kort(gewonnen)} van ${kort(QUOTA)}`} tone={gewonnen >= QUOTA ? "green" : "accent"} size={170} />
          <span style={{ fontSize: 12.5, color: "var(--text-3)" }}>Sleep een deal naar Gewonnen en zie de meter vollopen.</span>
        </section>
      </div>
      <Kanban
        aria-label="Pijplijn"
        columns={KOLOMMEN.map((k) => ({ ...k, badge: <Badge size="sm">{kort(som(k.id))}</Badge> }))}
        cards={naarKaarten(deals)}
        onCardsChange={(c) => setDeals(Object.fromEntries(Object.entries(c).map(([k, l]) => [k, l.map((x) => opId.get(x.id)!)])))}
        renderCard={(kaart, kolom) => {
          const d = opId.get(kaart.id)!;
          return (
            <div style={{ display: "grid", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong style={{ fontSize: 13 }}>{d.bedrijf}</strong>
                <span style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{euro(d.waarde)}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--text-3)" }}>
                <Avatar name={d.eigenaar} size={18} />
                <span style={{ flex: 1 }}>{d.eigenaar}</span>
                {kolom === "gewonnen" ? <Badge tone="green" size="sm">gewonnen</Badge> : <span>{d.dagen} d in fase</span>}
              </div>
            </div>
          );
        }}
      />
    </div>
  );
}
