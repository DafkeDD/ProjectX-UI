"use client";
import { useEffect, useMemo, useState } from "react";
import {
  Avatar, Badge, Button, Card, Chip, ChipGroup, DataTable, Icon, IconRail, IconRailItem, IconRailSeparator, SearchField,
  Segmented, Skeleton, type DataTableColumn,
} from "@projectx/ui";

type Vak = "frontend" | "backend" | "design" | "devops";
type Status = "beschikbaar" | "bezet" | "afwezig";

interface Ontwikkelaar {
  id: string;
  naam: string;
  rol: string;
  vak: Vak;
  team: string;
  status: Status;
  ervaring: number;
  skills: string[];
}

const MENSEN: Ontwikkelaar[] = [
  { id: "1", naam: "Lotte Maes", rol: "Senior frontend", vak: "frontend", team: "platform", status: "beschikbaar", ervaring: 8, skills: ["React", "Next.js", "Toegankelijkheid"] },
  { id: "2", naam: "Tom Claes", rol: "Backend", vak: "backend", team: "platform", status: "bezet", ervaring: 5, skills: ["Node", "PostgreSQL"] },
  { id: "3", naam: "Sarah Janssens", rol: "Productdesigner", vak: "design", team: "mobiel", status: "beschikbaar", ervaring: 6, skills: ["Figma", "Onderzoek"] },
  { id: "4", naam: "Mike De Smet", rol: "DevOps", vak: "devops", team: "data", status: "afwezig", ervaring: 9, skills: ["Kubernetes", "Terraform"] },
  { id: "5", naam: "Annelies Peeters", rol: "Frontend", vak: "frontend", team: "mobiel", status: "beschikbaar", ervaring: 3, skills: ["React Native", "TypeScript"] },
  { id: "6", naam: "Jonas Wouters", rol: "Backend", vak: "backend", team: "data", status: "beschikbaar", ervaring: 4, skills: ["Python", "Kafka"] },
  { id: "7", naam: "Elise Vermeulen", rol: "UX-schrijver", vak: "design", team: "platform", status: "bezet", ervaring: 7, skills: ["Microcopy", "Tests"] },
  { id: "8", naam: "Daan Peeters", rol: "Frontend", vak: "frontend", team: "data", status: "beschikbaar", ervaring: 2, skills: ["Vue", "D3"] },
  { id: "9", naam: "Nina Goossens", rol: "Platform-engineer", vak: "devops", team: "platform", status: "beschikbaar", ervaring: 6, skills: ["CI/CD", "Observability"] },
];

const VAKKEN: Array<{ value: Vak | "alle"; label: string }> = [
  { value: "alle", label: "Alle" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "design", label: "Design" },
  { value: "devops", label: "DevOps" },
];

const TEAMS = [
  { id: "alle", label: "Alle teams", icon: "users" },
  { id: "platform", label: "Platform", icon: "layers" },
  { id: "mobiel", label: "Mobiel", icon: "phone" },
  { id: "data", label: "Data", icon: "chart" },
] as const;

const TOON = { beschikbaar: "green", bezet: "amber", afwezig: "neutral" } as const;

const kolommen: Array<DataTableColumn<Ontwikkelaar>> = [
  {
    key: "naam",
    header: "Naam",
    sortable: true,
    strong: true,
    cell: (r) => (
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar name={r.naam} size={28} />
        {r.naam}
      </span>
    ),
  },
  { key: "rol", header: "Rol", sortable: true, hideBelow: 640 },
  { key: "ervaring", header: "Ervaring", sortable: true, align: "right", cell: (r) => `${r.ervaring} jaar` },
  { key: "status", header: "Status", sortable: true, cell: (r) => <Badge tone={TOON[r.status]} dot>{r.status}</Badge> },
];

function KaartLaden() {
  return (
    <Card style={{ padding: 16, display: "grid", gap: 12 }} aria-hidden="true">
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Skeleton circle width={40} height={40} />
        <div style={{ flex: 1, display: "grid", gap: 6 }}>
          <Skeleton width="70%" />
          <Skeleton width="45%" height={11} />
        </div>
      </div>
      <Skeleton lines={2} height={10} />
      <Skeleton width={90} height={28} />
    </Card>
  );
}

function Kaart({ o }: { o: Ontwikkelaar }) {
  return (
    <Card style={{ padding: 16, display: "grid", gap: 12, alignContent: "start" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
        <Avatar name={o.naam} size={40} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 650, fontSize: 14 }}>{o.naam}</div>
          <div style={{ fontSize: 12.5, color: "var(--text-3)" }}>
            {o.rol} · {o.ervaring} jaar
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {o.skills.map((s) => (
          <Badge key={s} tone="neutral" size="sm">
            {s}
          </Badge>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <Badge tone={TOON[o.status]} dot>
          {o.status}
        </Badge>
        <Button size="sm" variant="secondary">
          Profiel
        </Button>
      </div>
    </Card>
  );
}

export default function Demo() {
  const [paneel, setPaneel] = useState(true);
  const [team, setTeam] = useState<string>("alle");
  const [vak, setVak] = useState<Vak | "alle">("alle");
  const [zoek, setZoek] = useState("");
  const [weergave, setWeergave] = useState("kaarten");
  const [laden, setLaden] = useState(true);

  // Op een smal scherm begint het tweede paneel dicht.
  useEffect(() => {
    if (window.matchMedia("(max-width: 720px)").matches) setPaneel(false);
  }, []);

  // Doe alsof de lijst opnieuw van de server komt bij elk ander team of vak.
  useEffect(() => {
    setLaden(true);
    const t = window.setTimeout(() => setLaden(false), 700);
    return () => window.clearTimeout(t);
  }, [team, vak]);

  const inTeam = useMemo(() => MENSEN.filter((m) => team === "alle" || m.team === team), [team]);
  const zichtbaar = useMemo(() => {
    const q = zoek.trim().toLowerCase();
    return inTeam.filter(
      (m) => (vak === "alle" || m.vak === vak) && (!q || m.naam.toLowerCase().includes(q) || m.skills.some((s) => s.toLowerCase().includes(q))),
    );
  }, [inTeam, vak, zoek]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: paneel ? "auto minmax(0, 200px) minmax(0, 1fr)" : "auto minmax(0, 1fr)",
        gap: 14,
        alignItems: "start",
        minHeight: 560,
      }}
    >
      <IconRail aria-label="Hoofdmenu">
        <IconRailItem label="Start" icon={<Icon name="home" />} />
        <IconRailItem label="Team" icon={<Icon name="users" />} active />
        <IconRailItem label="Projecten" icon={<Icon name="folder" />} />
        <IconRailItem label="Berichten" icon={<Icon name="mail" />} badge={3} />
        <IconRailSeparator />
        <IconRailItem
          label={paneel ? "Paneel verbergen" : "Paneel tonen"}
          variant="light"
          icon={<Icon name={paneel ? "chevronsLeft" : "chevronsRight"} />}
          aria-expanded={paneel}
          aria-controls="team-paneel"
          onClick={() => setPaneel((v) => !v)}
        />
      </IconRail>

      {paneel && (
        <nav
          id="team-paneel"
          aria-label="Teams"
          style={{ border: "1px solid var(--border)", borderRadius: "var(--r-xl)", background: "var(--surface)", padding: 10, display: "grid", gap: 2 }}
        >
          <p style={{ margin: "4px 8px 8px", fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-3)" }}>Teams</p>
          {TEAMS.map((t) => {
            const aantal = t.id === "alle" ? MENSEN.length : MENSEN.filter((m) => m.team === t.id).length;
            const actief = team === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={actief ? "page" : undefined}
                onClick={() => setTeam(t.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "8px 10px", border: 0, borderRadius: "var(--r-md)",
                  background: actief ? "var(--accent-tint-2)" : "transparent", color: actief ? "var(--accent-active)" : "var(--text-2)",
                  font: "inherit", fontSize: 13.5, fontWeight: actief ? 650 : 500, cursor: "pointer", textAlign: "left",
                }}
              >
                <Icon name={t.icon} size={16} />
                <span style={{ flex: 1 }}>{t.label}</span>
                <span style={{ fontSize: 12, color: "var(--text-3)" }}>{aantal}</span>
              </button>
            );
          })}
        </nav>
      )}

      <section aria-label="Ontwikkelaars" style={{ display: "grid", gap: 14, minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18 }}>Ontwikkelaars</h3>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-3)" }} aria-live="polite">
              {laden ? "Laden…" : `${zichtbaar.length} van ${inTeam.length}`}
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <SearchField value={zoek} onValueChange={setZoek} placeholder="Zoek op naam of skill" aria-label="Zoek ontwikkelaars" style={{ width: 240 }} />
            <Segmented
              aria-label="Weergave"
              value={weergave}
              onValueChange={setWeergave}
              options={[
                { value: "kaarten", label: "Kaarten" },
                { value: "tabel", label: "Tabel" },
              ]}
            />
          </div>
        </div>

        <ChipGroup scrollable aria-label="Filter op vak">
          {VAKKEN.map((v) => (
            <Chip
              key={v.value}
              selected={vak === v.value}
              aria-pressed={vak === v.value}
              count={v.value === "alle" ? inTeam.length : inTeam.filter((m) => m.vak === v.value).length}
              onClick={() => setVak(v.value)}
            >
              {v.label}
            </Chip>
          ))}
        </ChipGroup>

        {weergave === "tabel" ? (
          <DataTable data={laden ? [] : zichtbaar} columns={kolommen} rowKey={(r) => r.id} pageSize={5} defaultSort={{ key: "naam", direction: "asc" }} />
        ) : (
          <div aria-busy={laden} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))", gap: 12 }}>
            {laden
              ? Array.from({ length: 6 }, (_, i) => <KaartLaden key={i} />)
              : zichtbaar.map((o) => <Kaart key={o.id} o={o} />)}
            {!laden && zichtbaar.length === 0 && <p style={{ color: "var(--text-3)", fontSize: 14 }}>Niemand gevonden. Probeer een ander filter.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
