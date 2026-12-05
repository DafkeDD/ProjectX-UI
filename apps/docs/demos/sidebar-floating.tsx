"use client";
import { useState } from "react";
import {
  AppShell, Content, Icon, PageHeader, Sidebar, SidebarBrand, SidebarFooter, SidebarGroup, SidebarItem, SidebarNav,
  SidebarSubItem, Topbar,
} from "@projectx/ui";
import type { IconName } from "@projectx/ui";

const MENU: Array<{ key: string; label: string; icon: IconName; items?: string[] }> = [
  { key: "home", label: "Home", icon: "home" },
  { key: "producten", label: "Producten", icon: "box", items: ["Catalogus", "Voorraad", "Categorieën"] },
  { key: "planning", label: "Planning", icon: "clock", items: ["Vandaag", "Deze week", "Kalender", "Verlof"] },
  { key: "leveringen", label: "Leveringen", icon: "truck", items: ["Actief", "Afgerond"] },
  { key: "meldingen", label: "Meldingen", icon: "alertCircle" },
  { key: "facturen", label: "Facturen", icon: "file" },
  { key: "rapporten", label: "Rapporten", icon: "chartBar" },
  { key: "account", label: "Account", icon: "shield" },
];

export default function Demo() {
  const [actief, setActief] = useState("Catalogus");

  return (
    <div style={{ height: 720, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell style={{ minHeight: 0, height: "100%" }}>
        <Sidebar variant="floating" style={{ height: "calc(100% - 24px)", maxHeight: "calc(100dvh - 24px)" }}>
          <SidebarBrand logo={<Icon name="dashboard" />} name="Dashboard" />
          <SidebarNav accordion aria-label="Hoofdmenu">
            {MENU.map((item) =>
              item.items ? (
                <SidebarGroup
                  key={item.key}
                  label={item.label}
                  icon={<Icon name={item.icon} />}
                  active={item.items.includes(actief)}
                  defaultOpen={item.key === "producten"}
                >
                  {item.items.map((sub) => (
                    <SidebarSubItem key={sub} active={actief === sub} onClick={() => setActief(sub)}>
                      {sub}
                    </SidebarSubItem>
                  ))}
                </SidebarGroup>
              ) : (
                <SidebarItem
                  key={item.key}
                  icon={<Icon name={item.icon} />}
                  active={actief === item.label}
                  onClick={() => setActief(item.label)}
                >
                  {item.label}
                </SidebarItem>
              )
            )}
          </SidebarNav>
          <SidebarFooter>
            <SidebarItem icon={<Icon name="settings" />} active={actief === "Instellingen"} onClick={() => setActief("Instellingen")}>
              Instellingen
            </SidebarItem>
          </SidebarFooter>
        </Sidebar>

        <div className="lui-shell-main">
          {/* Op mobiel staat hier de menuknop die het paneel inschuift. */}
          <Topbar style={{ background: "transparent", borderBottom: "none" }}>
            <strong style={{ fontSize: 15 }}>Dashboard</strong>
          </Topbar>
          <Content style={{ overflowY: "auto" }}>
            <PageHeader title={actief} description="Klap een groep open: de vorige gaat vanzelf dicht." />
          </Content>
        </div>
      </AppShell>
    </div>
  );
}
