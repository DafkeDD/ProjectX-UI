"use client";
import * as React from "react";
import { Badge, Checkbox, GanttChart, Segmented, WorkloadGrid, type GanttTask, type WorkloadCell } from "@projectx/ui";

const START = new Date(2027, 0, 4);
const TAKEN: GanttTask[] = [
  { id: "t1", label: "Routekaart", group: "Ferry-app", start: 0, length: 3, tone: "blue", progress: 1 },
  { id: "t2", label: "Ticketflow", group: "Ferry-app", start: 3, length: 4, tone: "blue", after: "t1", progress: 0.5 },
  { id: "t3", label: "Logo-routes", group: "Café rebrand", start: 1, length: 3, tone: "amber", progress: 0.3 },
  { id: "t4", label: "Verpakking", group: "Café rebrand", start: 4, length: 4, tone: "amber", after: "t3" },
  { id: "t5", label: "Patiëntflow", group: "Kliniekportaal", start: 2, length: 5, tone: "green", progress: 0.7 },
  { id: "t6", label: "Fotoshoot", group: "Marketing", start: 8, length: 2, tone: "violet", after: "t4" },
];
const DAGEN = ["ma 4", "di 5", "wo 6", "do 7", "vr 8"];
const TEAM = [
  { id: "maya", name: "Maya Okafor", role: "Studio lead", hours: [4, 4, 6, 4, 2.8] },
  { id: "jonas", name: "Jonas Berg", role: "Designer", hours: [6.8, 6.8, 9.2, 6.8, 6.8] },
  { id: "priya", name: "Priya Shah", role: "Developer", hours: [5.2, 5.2, 5.2, 0, 4] },
  { id: "aiko", name: "Aiko Tanaka", role: "Developer", hours: [2.4, 2.4, 3.2, 3.2, 3.2] },
];
const KLEUREN = [
  { id: "zon", naam: "Zon", kleur: "var(--amber)" },
  { id: "lucht", naam: "Lucht", kleur: "var(--blue)" },
  { id: "munt", naam: "Munt", kleur: "var(--green)" },
  { id: "lila", naam: "Lila", kleur: "var(--violet)" },
];

export default function Demo() {
  const [tab, setTab] = React.useState("tijdlijn");
  const [taken, setTaken] = React.useState(TAKEN);
  const [klaar, setKlaar] = React.useState<string[]>(["t1"]);
  const [cel, setCel] = React.useState<WorkloadCell | null>(null);
  const [kleur, setKleur] = React.useState(KLEUREN[2]);
  const accent = {
    "--accent": kleur.kleur,
    "--accent-hover": `color-mix(in oklab, ${kleur.kleur} 85%, #000)`,
    "--accent-active": `color-mix(in oklab, ${kleur.kleur} 70%, #000)`,
    "--accent-tint": `color-mix(in oklab, ${kleur.kleur} 12%, var(--surface))`,
    "--accent-tint-2": `color-mix(in oklab, ${kleur.kleur} 24%, var(--surface))`,
    "--accent-fg": "#fff",
  } as React.CSSProperties;
  const open = taken.filter((t) => !klaar.includes(t.id));

  return (
    <div style={{ ...accent, display: "grid", gap: 14, width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: 18 }}>Evenload</strong>
          <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>Woensdag 6 januari · {open.length} open taken</div>
        </div>
        <Segmented
          value={tab}
          onValueChange={setTab}
          aria-label="Weergave"
          options={[
            { value: "tijdlijn", label: "Tijdlijn" },
            { value: "team", label: "Team" },
            { value: "taken", label: "Taken" },
            { value: "instellingen", label: "Instellingen" },
          ]}
        />
      </div>

      {tab === "tijdlijn" ? (
        <div style={{ display: "grid", gap: 8 }}>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>Verschuif een taak, de volgende volgt.</span>
          <GanttChart startDate={START} days={14} today={2} tasks={taken} onTasksChange={setTaken} />
        </div>
      ) : null}

      {tab === "team" ? (
        <div style={{ display: "grid", gap: 10 }}>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>Te veel werk? Rood betekent overboekt: geef een taak door.</span>
          <WorkloadGrid people={TEAM} days={DAGEN} selected={cel ? { person: cel.person.id, day: cel.day } : null} onSelect={setCel} />
          {cel ? (
            <div style={{ padding: 12, borderRadius: "var(--r-lg)", background: "var(--surface-2)", fontSize: 13 }}>
              <strong>{cel.person.name}</strong> · {DAGEN[cel.day]} · {cel.hours} van 8 uur {cel.hours > 8 ? <Badge tone="red" size="sm">overboekt</Badge> : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {tab === "taken" ? (
        <ul aria-label="Taken" style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
          {taken.map((t) => (
            <li key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--r-md)", background: "var(--surface)" }}>
              <Checkbox
                checked={klaar.includes(t.id)}
                onChange={(e) => setKlaar((k) => (e.target.checked ? [...k, t.id] : k.filter((x) => x !== t.id)))}
                label={<span style={{ textDecoration: klaar.includes(t.id) ? "line-through" : undefined }}>{t.label}</span>}
              />
              <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-3)" }}>{t.group}</span>
              {klaar.includes(t.id) ? <Badge tone="green" size="sm">klaar</Badge> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {tab === "instellingen" ? (
        <section style={{ display: "grid", gap: 12, padding: 16, border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)" }}>
          <strong>Maak het van jou</strong>
          <span style={{ fontSize: 13, color: "var(--text-3)" }}>Kies een kleur; alles hierboven volgt meteen.</span>
          <div role="radiogroup" aria-label="Accentkleur" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {KLEUREN.map((k) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={kleur.id === k.id}
                onClick={() => setKleur(k)}
                style={{
                  display: "grid", justifyItems: "center", gap: 6, padding: 10, borderRadius: "var(--r-lg)", cursor: "pointer", font: "inherit", fontSize: 12.5,
                  background: "var(--surface)", color: "var(--text)", border: kleur.id === k.id ? `2px solid ${k.kleur}` : "2px solid var(--border)",
                }}
              >
                <span style={{ width: 40, height: 40, borderRadius: 12, background: k.kleur }} />
                {k.naam}
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
