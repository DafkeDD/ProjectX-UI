"use client";
import { useState } from "react";
import {
  AppShell, Avatar, Badge, Button, Card, Content, Icon, PageHeader, Progress, Segmented, Sidebar, SidebarBrand,
  SidebarExpandedOnly, SidebarFooter, SidebarItem, SidebarNav, SidebarSearch, SidebarSection, SidebarTrigger, SidebarUser,
} from "@projectx/ui";

type Status = "live" | "gepauzeerd" | "faalt";

const AGENTS: Array<{
  naam: string; doel: string; modellen: string[]; maand: number; runs: number; succes: number; eigenaar: string; status: Status;
}> = [
  { naam: "Supportcopiloot", doel: "Schrijft een eerste antwoord op elk ticket", modellen: ["Kestrel Lite", "Kestrel 3.7"], maand: 4106, runs: 11008, succes: 98.0, eigenaar: "Sana Qureshi", status: "live" },
  { naam: "SQL-analist", doel: "Beantwoordt datavragen in gewone taal", modellen: ["Atlas 4.1", "Ion r2"], maand: 1285, runs: 7419, succes: 98.0, eigenaar: "Lucia Ferreira", status: "live" },
  { naam: "Werkstroomrouter", doel: "Stuurt elke aanvraag naar het juiste team", modellen: ["Atlas mini"], maand: 232, runs: 3794, succes: 97.8, eigenaar: "Kenji Ota", status: "live" },
  { naam: "Docs zoeken", doel: "Vindt en citeert het helpcentrum", modellen: ["Wren 2", "Kestrel Lite"], maand: 293, runs: 3894, succes: 96.4, eigenaar: "Hye-jin Seo", status: "gepauzeerd" },
  { naam: "Factuurlezer", doel: "Zet pdf's van leveranciers om in rijen", modellen: ["Atlas mini", "Atlas 4.1"], maand: 313, runs: 8418, succes: 71.2, eigenaar: "Lena Vogt", status: "faalt" },
  { naam: "Codereview-bot", doel: "Geeft commentaar op elke pull request", modellen: ["Ion r2"], maand: 676, runs: 7139, succes: 98.5, eigenaar: "Theo Lindgren", status: "live" },
];

const euro = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const getal = new Intl.NumberFormat("nl-BE");
const TOON = { live: "green", gepauzeerd: "neutral", faalt: "red" } as const;

export default function Demo() {
  const [filter, setFilter] = useState("alle");
  const [pauze, setPauze] = useState<Record<string, boolean>>({ "Docs zoeken": true });
  const status = (naam: string, s: Status): Status => (s === "faalt" ? s : pauze[naam] ? "gepauzeerd" : "live");
  const lijst = AGENTS.filter((a) => filter === "alle" || status(a.naam, a.status) === filter);
  const telling = (s: Status) => AGENTS.filter((a) => status(a.naam, a.status) === s).length;

  return (
    <div style={{ height: 760, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell style={{ minHeight: 0, height: "100%" }}>
        <Sidebar>
          <SidebarBrand logo={<Icon name="sparkles" />} name="Tokenwacht" subtitle="Dafke NV · productie" />
          <SidebarSearch placeholder="Zoek agents" shortcut="⌘K" />
          <SidebarNav aria-label="Hoofdmenu">
            <SidebarSection>Opvolgen</SidebarSection>
            <SidebarItem icon={<Icon name="dashboard" />}>Overzicht</SidebarItem>
            <SidebarItem icon={<Icon name="chart" />}>Verbruik</SidebarItem>
            <SidebarItem icon={<Icon name="layers" />}>Modellen</SidebarItem>
            <SidebarItem icon={<Icon name="users" />} active badge={telling("faalt") || undefined}>Agents</SidebarItem>
            <SidebarSection>Kosten</SidebarSection>
            <SidebarItem icon={<Icon name="creditcard" />}>Facturatie</SidebarItem>
            <SidebarItem icon={<Icon name="archive" />}>Promptcache</SidebarItem>
            <SidebarSection>Beheer</SidebarSection>
            <SidebarItem icon={<Icon name="shield" />}>Vangrails</SidebarItem>
            <SidebarItem icon={<Icon name="key" />}>API-sleutels</SidebarItem>
          </SidebarNav>
          <SidebarFooter>
            <SidebarExpandedOnly>
              <div style={{ padding: 12, borderRadius: "var(--r-lg)", background: "var(--sidebar-ink)", color: "var(--sidebar-ink-text)", display: "grid", gap: 6 }}>
                <span style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5 }}>
                  <span>Tegoed</span><span>Automatisch bijladen</span>
                </span>
                <strong style={{ fontSize: 20, color: "var(--sidebar-ink-strong)" }}>{euro.format(10750)}</strong>
                <Progress value={72} size="sm" tone="green" aria-label="Tegoed" />
                <span style={{ fontSize: 11 }}>Genoeg voor ±35 dagen</span>
              </div>
            </SidebarExpandedOnly>
            <SidebarUser avatar={<Avatar name="Amara Diallo" size={32} />} name="Amara Diallo" detail="Beheerder" />
          </SidebarFooter>
        </Sidebar>

        <div className="lui-shell-main">
          <Content style={{ overflowY: "auto" }} wide>
            <SidebarTrigger />
            <PageHeader
              title="Agents"
              description={`${telling("live")} live · ${telling("faalt")} faalt · ${euro.format(215)} verbruikt door agents vandaag`}
              actions={
                <>
                  {telling("faalt") > 0 && <Badge tone="red" dot pulse>{telling("faalt")} agent faalt</Badge>}
                  <Button icon={<Icon name="plus" />}>Nieuwe agent</Button>
                </>
              }
            />
            <div style={{ overflowX: "auto", paddingBottom: 2 }}>
            <Segmented
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: "alle", label: `Alle ${AGENTS.length}` },
                { value: "live", label: `Live ${telling("live")}` },
                { value: "gepauzeerd", label: `Gepauzeerd ${telling("gepauzeerd")}` },
                { value: "faalt", label: `Faalt ${telling("faalt")}` },
              ]}
            />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14, marginTop: 16 }}>
              {lijst.map((a) => {
                const s = status(a.naam, a.status);
                return (
                  <Card key={a.naam} style={{ padding: 16, display: "grid", gap: 12 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <span style={{ display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: "var(--r-full)", background: "var(--surface-3)", flex: "none" }}>
                        <Icon name="sparkles" size={16} />
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: "block", fontSize: 14 }}>{a.naam}</strong>
                        <span style={{ fontSize: 12, color: "var(--text-3)" }}>{a.doel}</span>
                      </span>
                      <Badge tone={TOON[s]} size="sm" dot>{s}</Badge>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {a.modellen.map((m) => <Badge key={m} size="sm" tone="accent">{m}</Badge>)}
                    </div>
                    <dl style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: 0, fontSize: 12 }}>
                      {[["Deze maand", euro.format(a.maand)], ["Runs vandaag", getal.format(a.runs)], ["Geslaagd", `${a.succes.toLocaleString("nl-BE")}%`]].map(([k, v]) => (
                        <div key={k}>
                          <dt style={{ color: "var(--text-3)" }}>{k}</dt>
                          <dd style={{ margin: 0, fontSize: 15, fontWeight: 650 }}>{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <Progress value={a.succes} size="sm" tone={a.succes > 95 ? "green" : a.succes > 85 ? "amber" : "red"} aria-label={`Geslaagd ${a.naam}`} />
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-2)" }}>
                      <Avatar name={a.eigenaar} size={22} />
                      <span style={{ flex: 1 }}>{a.eigenaar}</span>
                      {s === "faalt" ? (
                        <Button size="sm" variant="danger-soft" icon={<Icon name="refresh" />}>Opnieuw</Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Icon name={s === "live" ? "pause" : "play"} />}
                          onClick={() => setPauze((p) => ({ ...p, [a.naam]: s === "live" }))}
                        >
                          {s === "live" ? "Pauzeren" : "Hervatten"}
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </Content>
        </div>
      </AppShell>
    </div>
  );
}
