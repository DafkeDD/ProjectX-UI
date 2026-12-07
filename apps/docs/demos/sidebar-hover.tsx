"use client";
import { useState } from "react";
import { AppShell, AppMain, Content, Icon, PageHeader, Sidebar, SidebarBrand, SidebarItem, SidebarNav, SidebarSection, SidebarTrigger } from "@projectx/ui";

export default function Demo() {
  const [actief, setActief] = useState("Overzicht");
  const item = (label: string, icon: Parameters<typeof Icon>[0]["name"], badge?: number) => (
    <SidebarItem icon={<Icon name={icon} />} active={actief === label} onClick={() => setActief(label)} badge={badge}>
      {label}
    </SidebarItem>
  );
  return (
    <div style={{ height: 460, border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", background: "var(--bg)" }}>
      <AppShell defaultCollapsed style={{ minHeight: 0, height: "100%" }}>
        <Sidebar expandOnHover style={{ height: "100%" }}>
          <SidebarBrand logo={<Icon name="globe" />} name="Reizen" subtitle="Beweeg erover" />
          <SidebarNav aria-label="Hoofdmenu">
            <SidebarSection>Menu</SidebarSection>
            {item("Overzicht", "home")}
            {item("Vluchten", "send", 3)}
            {item("Boekingen", "ticket")}
            {item("Portefeuille", "creditcard")}
            {item("Instellingen", "settings")}
          </SidebarNav>
        </Sidebar>
        <AppMain>
          <Content>
            <SidebarTrigger />
            <PageHeader title={actief} description="Beweeg met de muis over de rail, of tab erin: hij klapt open over de pagina en weer dicht als je weggaat." />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ height: 90, borderRadius: "var(--r-lg)", background: "var(--surface)", border: "1px solid var(--border)" }} />
              ))}
            </div>
          </Content>
        </AppMain>
      </AppShell>
    </div>
  );
}
