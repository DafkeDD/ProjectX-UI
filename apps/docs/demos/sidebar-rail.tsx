"use client";
import { useState } from "react";
import {
  AppShell, Avatar, Badge, Button, Content, Icon, PageHeader, Sidebar, SidebarBrand, SidebarFooter, SidebarGroup, SidebarItem,
  SidebarNav, SidebarSearch, SidebarSection, SidebarSubItem, SidebarSwitch, SidebarTrigger, SidebarUser,
} from "@projectx/ui";

const BERICHTEN = [
  { naam: "Clara", tekst: "Je voice-over is klaar", tijd: "2 min", nieuw: true },
  { naam: "Hugo", tekst: "4 afbeeldingen gemaakt, 9:16", tijd: "8 min", nieuw: true },
  { naam: "Brandteam", tekst: "Tekst en hashtags goedgekeurd", tijd: "1 u", nieuw: true },
  { naam: "Ontwerpbot", tekst: "Nieuwe mockups in de huisstijl", tijd: "3 u", nieuw: false },
];

function Berichten() {
  return (
    <>
      {BERICHTEN.map((bericht) => (
        <SidebarItem key={bericht.naam} style={{ height: "auto", padding: "8px 10px" }} tooltip={bericht.naam}>
          <span style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Avatar name={bericht.naam} size={34} />
            <span style={{ flex: 1, minWidth: 0, display: "grid", gap: 2 }}>
              <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <strong style={{ color: "var(--text)", fontSize: 13.5 }}>{bericht.naam}</strong>
                <span style={{ fontSize: 11.5, color: "var(--text-3)", fontWeight: 500 }}>{bericht.tijd}</span>
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 450, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {bericht.tekst}
              </span>
            </span>
          </span>
        </SidebarItem>
      ))}
      <Button block icon={<Icon name="plus" />} style={{ marginTop: 10 }}>
        Nieuw bericht
      </Button>
    </>
  );
}

export default function Demo() {
  const [actief, setActief] = useState("Dashboard");
  const [nacht, setNacht] = useState(false);

  const item = (label: string, icon: Parameters<typeof Icon>[0]["name"], extra: { badge?: number; dot?: boolean } = {}) => (
    <SidebarItem icon={<Icon name={icon} />} active={actief === label} onClick={() => setActief(label)} {...extra}>
      {label}
    </SidebarItem>
  );

  return (
    <div style={{ height: 820, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell style={{ minHeight: 0, height: "100%" }}>
        <Sidebar variant="floating" collapsePlacement="top" style={{ height: "calc(100% - 24px)", maxHeight: "calc(100dvh - 24px)" }}>
          <SidebarBrand logo={<Icon name="sparkles" />} name="Studio" subtitle="Werkruimte" />
          <SidebarSearch placeholder="Zoek tools" shortcut="⌘K" />
          <SidebarNav aria-label="Hoofdmenu">
            <SidebarSection>Algemeen</SidebarSection>
            {item("Dashboard", "dashboard")}
            {item("Activiteit", "bell", { badge: 12 })}
            {item("Prompts", "sparkles")}
            {item("Planning", "calendar", { dot: true })}
            <SidebarSection>Werkruimte</SidebarSection>
            <SidebarItem
              icon={<Icon name="mail" />}
              badge={3}
              panel={{ title: "Berichten", subtitle: "3 ongelezen", content: <Berichten /> }}
            >
              Berichten
            </SidebarItem>
            <SidebarGroup label="Projecten" icon={<Icon name="layers" />} defaultOpen active={["Reels", "Carrousels", "Huisstijl"].includes(actief)}>
              <SidebarSubItem tone="green" active={actief === "Reels"} onClick={() => setActief("Reels")}>Reels</SidebarSubItem>
              <SidebarSubItem tone="amber" active={actief === "Carrousels"} onClick={() => setActief("Carrousels")}>Carrousels</SidebarSubItem>
              <SidebarSubItem tone="violet" active={actief === "Huisstijl"} onClick={() => setActief("Huisstijl")}>Huisstijl</SidebarSubItem>
            </SidebarGroup>
            {item("Rapporten", "chartBar")}
            {item("Instellingen", "settings")}
          </SidebarNav>
          <SidebarFooter>
            <SidebarSwitch icon={<Icon name={nacht ? "moon" : "sun"} />} label="Nachtmodus" checked={nacht} onCheckedChange={setNacht} />
            <SidebarUser avatar={<Avatar name="Dana Peeters" size={34} />} name="Dana Peeters" detail="@dana" />
          </SidebarFooter>
        </Sidebar>

        <div className="lui-shell-main">
          <Content style={{ overflowY: "auto" }}>
            {/* Alleen zichtbaar op gsm: schuift de zijbalk in. */}
            <SidebarTrigger />
            <PageHeader title={actief} description="Klap de rail in met de knop bovenaan; tik op Berichten voor het doorklikpaneel." />
            <Badge tone="accent">Nachtmodus {nacht ? "aan" : "uit"}</Badge>
          </Content>
        </div>
      </AppShell>
    </div>
  );
}
