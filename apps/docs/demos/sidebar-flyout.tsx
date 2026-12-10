"use client";
import { useState } from "react";
import {
  AppShell, Avatar, Content, Icon, PageHeader, Segmented, Sidebar, SidebarBrand, SidebarFooter, SidebarGroup, SidebarItem, SidebarNav, SidebarTrigger,
  SidebarSearch, SidebarSection, SidebarSubItem,
} from "@projectx/ui";

const GROEPEN = [
  { label: "Figma-bestanden", icon: "image", tone: "green", items: ["Huisstijl", "App-schermen", "Iconen"] },
  { label: "Downloads", icon: "download", tone: "blue", items: ["Facturen 2026", "Logo's", "Presentaties"] },
  { label: "Kosten", icon: "euro", tone: "red", items: ["Maandrapport", "Facturen", "Abonnementen", "Budget"] },
  { label: "Cadeaus", icon: "bag", tone: "amber", items: ["Kerstpakketten", "Bonnen"] },
] as const;

export default function Demo() {
  const [actief, setActief] = useState("Start");
  const [thema, setThema] = useState("licht");

  const item = (label: string, icon: Parameters<typeof Icon>[0]["name"], badge?: number) => (
    <SidebarItem icon={<Icon name={icon} />} active={actief === label} onClick={() => setActief(label)} badge={badge}>
      {label}
    </SidebarItem>
  );

  return (
    <div style={{ height: 640, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell defaultCollapsed style={{ minHeight: 0, height: "100%" }}>
        <Sidebar variant="floating" collapsePlacement="top" style={{ height: "calc(100% - 24px)" }}>
          <SidebarBrand logo={<Icon name="sparkles" />} name="Alair Creative" />
          <SidebarSearch placeholder="Zoeken" shortcut="⌘K" />
          <SidebarNav aria-label="Hoofdmenu">
            <SidebarSection>Menu</SidebarSection>
            {item("Start", "home")}
            {item("Taken", "checks", 12)}
            {item("Activiteit", "chart")}
            {item("Gebruikers", "users")}
            {item("Meldingen", "bell", 14)}
            <SidebarSection>Groepen</SidebarSection>
            {GROEPEN.map((groep) => (
              <SidebarGroup
                key={groep.label}
                flyout
                label={groep.label}
                icon={<Icon name={groep.icon} />}
                active={(groep.items as readonly string[]).includes(actief)}
              >
                {groep.items.map((naam) => (
                  <SidebarSubItem key={naam} tone={groep.tone} active={actief === naam} onClick={() => setActief(naam)}>
                    {naam}
                  </SidebarSubItem>
                ))}
              </SidebarGroup>
            ))}
          </SidebarNav>
          <SidebarFooter>
            <Segmented
              aria-label="Thema"
              size="sm"
              value={thema}
              onValueChange={setThema}
              options={[
                { value: "licht", label: "Licht", icon: <Icon name="sun" size={14} /> },
                { value: "donker", label: "Donker", icon: <Icon name="moon" size={14} /> },
              ]}
              className="lui-sidebar-label"
            />
            <SidebarItem icon={<Avatar name="Sam Wouters" size={24} />}>Sam Wouters</SidebarItem>
          </SidebarFooter>
        </Sidebar>
        <Content>
          {/* Alleen zichtbaar op gsm: schuift de zijbalk in. */}
          <SidebarTrigger />
          <PageHeader title={actief} description="Klik op een groep: de subitems klappen naast de zijbalk open, ook als hij ingeklapt is." />
        </Content>
      </AppShell>
    </div>
  );
}
