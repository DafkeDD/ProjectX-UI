"use client";
import { useState } from "react";
import { Icon, IconRail, IconRailItem, IconRailSeparator } from "@projectx/ui";

const ITEMS = [
  { id: "start", label: "Start", icon: "home" },
  { id: "rapporten", label: "Rapporten", icon: "chart" },
  { id: "meldingen", label: "Meldingen", icon: "bell", badge: 4 },
  { id: "agenda", label: "Agenda", icon: "calendar" },
  { id: "berichten", label: "Berichten", icon: "mail", badge: 3 },
  { id: "facturen", label: "Facturen", icon: "file", badge: 2 },
  { id: "team", label: "Team", icon: "users" },
  { id: "instellingen", label: "Instellingen", icon: "settings" },
] as const;

export default function Demo() {
  const [actief, setActief] = useState("start");
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
      <IconRail aria-label="Hoofdmenu">
        {ITEMS.map((item) => (
          <IconRailItem
            key={item.id}
            label={item.label}
            icon={<Icon name={item.icon} />}
            badge={"badge" in item ? item.badge : undefined}
            active={actief === item.id}
            onClick={() => setActief(item.id)}
          />
        ))}
        <IconRailSeparator />
        <IconRailItem label="Profiel" variant="light" icon={<Icon name="user" />} />
      </IconRail>
      <span style={{ fontSize: 14, color: "var(--text-3)" }}>Actief: {ITEMS.find((i) => i.id === actief)?.label}</span>
    </div>
  );
}
