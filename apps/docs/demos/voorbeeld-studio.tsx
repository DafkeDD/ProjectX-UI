"use client";
import { useState } from "react";
import {
  ActivityRings, Avatar, AvatarGroup, Badge, Button, Card, Icon, Sparkline, Stat, StatGrid,
} from "@projectx/ui";

const DAGEN = [
  { d: "ma", n: 30 }, { d: "di", n: 1 }, { d: "wo", n: 2 }, { d: "do", n: 3 }, { d: "vr", n: 4 }, { d: "za", n: 5 }, { d: "zo", n: 6 },
];
const NAMEN = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];
const AFSPRAKEN: Record<number, Array<{ uur: string; titel: string; waar: string; kleur: string }>> = {
  5: [
    { uur: "13:30", titel: "Ontwerpoverleg met Lumen", waar: "Videogesprek", kleur: "var(--violet)" },
    { uur: "14:45", titel: "Klantgesprek Globex", waar: "Videogesprek", kleur: "var(--amber)" },
    { uur: "16:45", titel: "Teamretro van de week", waar: "Lounge", kleur: "var(--blue)" },
  ],
  4: [{ uur: "10:00", titel: "Sprintplanning", waar: "Vergaderzaal 2", kleur: "var(--green)" }],
};
const ACTIES = [
  ["plus", "Nieuw project"], ["send", "Factuur sturen"], ["euro", "Betaling opvolgen"],
  ["clock", "Timer starten"], ["user", "Klant toevoegen"], ["download", "Facturen exporteren"],
] as const;

export default function Demo() {
  const [dag, setDag] = useState(5);
  const afspraken = AFSPRAKEN[dag] ?? [];

  return (
    <div style={{ width: "100%", display: "grid", gap: 16, padding: 4 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>Goedemiddag, studio</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-3)" }}>Zaterdag 5 december · 9 dingen vragen je aandacht</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="secondary" icon={<Icon name="clock" />}>Activiteit</Button>
          <Button icon={<Icon name="plus" />}>Lid uitnodigen</Button>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Card style={{ flex: "2 1 460px", padding: 22, display: "flex", flexDirection: "row", gap: 20, alignItems: "center", flexWrap: "wrap", background: "color-mix(in srgb, var(--accent) 10%, var(--surface))", borderColor: "var(--accent-border)" }}>
          <div style={{ flex: "1 1 260px", display: "grid", gap: 12 }}>
            <Badge tone="accent" dot pulse style={{ justifySelf: "start" }}>Sprint 25 · 4 teamleden online</Badge>
            <h4 style={{ margin: 0, fontSize: 26, lineHeight: 1.15, fontWeight: 700, letterSpacing: "-0.02em" }}>Een drukke week voor de studio</h4>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-2)" }}>64% van de sprint is af en twee lanceringen staan klaar.</p>
            <dl style={{ display: "flex", gap: 26, margin: 0 }}>
              {[["7", "projecten live"], ["19", "taken deze week"], ["98%", "op tijd"]].map(([v, k]) => (
                <div key={k}>
                  <dd style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{v}</dd>
                  <dt style={{ fontSize: 11.5, color: "var(--text-3)" }}>{k}</dt>
                </div>
              ))}
            </dl>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <Button size="sm" iconRight={<Icon name="arrowRight" />}>Sprint bekijken</Button>
              <AvatarGroup max={4} size={28}>
                {["Lien Maes", "Omar Haddad", "Eva Claes", "Tom Wouters", "Sara Jacobs"].map((n) => <Avatar key={n} name={n} />)}
              </AvatarGroup>
            </div>
          </div>
          <ActivityRings
            size={150}
            thickness={13}
            legend={false}
            rings={[
              { label: "Sprint af", value: 64, goal: 100, tone: "accent" },
              { label: "Lanceringen klaar", value: 2, goal: 3, tone: "violet" },
            ]}
          >
            <strong style={{ fontSize: 24, color: "var(--text)" }}>64%</strong>
            <span style={{ fontSize: 11 }}>af</span>
          </ActivityRings>
        </Card>

        <Card style={{ flex: "1 1 260px", padding: 18, display: "grid", gap: 12, alignContent: "start" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <strong style={{ fontSize: 30, color: "var(--accent)" }}>{String(dag).padStart(2, "0")}</strong>
            <span>
              <strong style={{ display: "block", fontSize: 14 }}>{NAMEN[DAGEN.findIndex((d) => d.n === dag)]}</strong>
              <span style={{ fontSize: 12, color: "var(--text-3)" }}>{afspraken.length} afspraken</span>
            </span>
          </div>
          <div role="group" aria-label="Kies een dag" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {DAGEN.map((d) => (
              <button
                key={d.n}
                type="button"
                aria-pressed={d.n === dag}
                onClick={() => setDag(d.n)}
                style={{
                  display: "grid", gap: 2, padding: "6px 0", border: 0, borderRadius: "var(--r-md)", cursor: "pointer", font: "inherit",
                  background: d.n === dag ? "var(--accent)" : "transparent", color: d.n === dag ? "var(--accent-fg)" : "var(--text-2)",
                }}
              >
                <span style={{ fontSize: 10.5, opacity: 0.75 }}>{d.d}</span>
                <span style={{ fontSize: 13, fontWeight: 650 }}>{d.n}</span>
              </button>
            ))}
          </div>
          {afspraken.length ? afspraken.map((a) => (
            <div key={a.uur} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 10px", borderRadius: "var(--r-md)", background: "var(--surface-2)" }}>
              <span style={{ fontSize: 12, color: "var(--text-3)", fontVariantNumeric: "tabular-nums" }}>{a.uur}</span>
              <span style={{ width: 3, alignSelf: "stretch", borderRadius: 2, background: a.kleur }} />
              <span style={{ display: "grid" }}>
                <strong style={{ fontSize: 13 }}>{a.titel}</strong>
                <span style={{ fontSize: 11.5, color: "var(--text-3)" }}>{a.waar}</span>
              </span>
            </div>
          )) : <span style={{ fontSize: 13, color: "var(--text-3)" }}>Niets gepland.</span>}
        </Card>
      </div>

      <StatGrid min={180}>
        <Stat label="Actieve projecten" value="7" icon={<Icon name="layers" />} delta={12} deltaLabel="vs. vorige maand" chart={<Sparkline data={[3, 4, 4, 5, 6, 6, 7]} height={32} />} />
        <Stat label="Taken af · 7 dagen" value="19" icon={<Icon name="checks" />} tone="green" delta={18.2} chart={<Sparkline data={[2, 4, 3, 5, 2, 1, 2]} height={32} color="var(--green)" />} />
        <Stat label="Omzet · 30 dagen" value="€ 56.790" icon={<Icon name="euro" />} tone="violet" delta={16.7} chart={<Sparkline data={[30, 34, 31, 40, 45, 43, 57]} height={32} color="var(--violet)" />} />
        <Stat label="Uren geregistreerd" value="92,5" icon={<Icon name="clock" />} tone="amber" delta={-4.8} chart={<Sparkline data={[18, 14, 16, 12, 15, 10, 8]} height={32} color="var(--amber)" />} />
      </StatGrid>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))", gap: 10 }}>
        {ACTIES.map(([icoon, label]) => (
          <Button key={label} variant="secondary" icon={<Icon name={icoon} />} style={{ justifyContent: "flex-start" }}>
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
