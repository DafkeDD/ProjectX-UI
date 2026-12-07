"use client";
import { useState } from "react";
import {
  AppShell, AppMain, Content, Icon, Sidebar, SidebarBrand, SidebarItem, SidebarNav, SidebarSection, Topbar,
  type AppShellMobileMode,
} from "@projectx/ui";

const MODI: { mode: AppShellMobileMode; titel: string }[] = [
  { mode: "overlay", titel: "Over de pagina" },
  { mode: "push", titel: "Duwt opzij" },
  { mode: "reveal", titel: "Onthult eronder" },
];

function Telefoon({ mode, titel }: { mode: AppShellMobileMode; titel: string }) {
  const [actief, setActief] = useState("Overzicht");
  const item = (label: string, icon: Parameters<typeof Icon>[0]["name"]) => (
    <SidebarItem icon={<Icon name={icon} />} active={actief === label} onClick={() => setActief(label)}>
      {label}
    </SidebarItem>
  );
  return (
    <figure style={{ display: "grid", gap: 10, justifyItems: "center", margin: 0 }}>
      <div
        style={{
          width: 280, height: 520, border: "1px solid var(--border)", borderRadius: 32, padding: 8,
          background: "var(--surface-3)", boxShadow: "var(--sh-md)",
        }}
      >
        <AppShell compact mobileMode={mode} style={{ height: "100%", borderRadius: 25, background: "var(--bg)" }} aria-label={titel}>
          <Sidebar tone={mode === "reveal" ? "inverted" : "surface"}>
            <SidebarBrand logo={<Icon name="globe" />} name="Reizen" subtitle={titel} />
            <SidebarNav aria-label={`Menu ${titel}`}>
              <SidebarSection>Menu</SidebarSection>
              {item("Overzicht", "home")}
              {item("Vluchten", "send")}
              {item("Boekingen", "ticket")}
              {item("Portefeuille", "creditcard")}
              {item("Instellingen", "settings")}
            </SidebarNav>
          </Sidebar>
          <AppMain>
            <Topbar>
              <strong style={{ fontSize: 15 }}>{actief}</strong>
            </Topbar>
            <Content>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ height: 96, borderRadius: "var(--r-lg)", background: "var(--accent-tint)", border: "1px solid var(--accent-border)" }} />
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ width: 36, height: 36, borderRadius: "var(--r-md)", background: "var(--surface-3)" }} />
                    <span style={{ flex: 1, display: "grid", gap: 6 }}>
                      <span style={{ height: 9, width: "70%", borderRadius: 9, background: "var(--surface-3)" }} />
                      <span style={{ height: 9, width: "45%", borderRadius: 9, background: "var(--surface-3)" }} />
                    </span>
                  </div>
                ))}
              </div>
            </Content>
          </AppMain>
        </AppShell>
      </div>
      <figcaption style={{ fontSize: 13, color: "var(--text-2)" }}>
        <code>mobileMode="{mode}"</code>
      </figcaption>
    </figure>
  );
}

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28, justifyContent: "center" }}>
      {MODI.map((m) => (
        <Telefoon key={m.mode} {...m} />
      ))}
    </div>
  );
}
