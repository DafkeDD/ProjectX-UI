"use client";
import { useState } from "react";
import { Icon, LiquidTab, LiquidTabs } from "@projectx/ui";

export default function Demo() {
  const [tab, setTab] = useState("home");
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "center" }}>
      <LiquidTabs value={tab} onValueChange={setTab} aria-label="Hoofdmenu">
        <LiquidTab value="home" label="Start" icon={<Icon name="home" />} />
        <LiquidTab value="ontdek" label="Ontdekken" icon={<Icon name="globe" />} />
        <LiquidTab value="zoek" label="Zoeken" icon={<Icon name="search" />} />
        <LiquidTab value="profiel" label="Profiel" icon={<Icon name="user" />} />
      </LiquidTabs>
      <p style={{ fontSize: 13, color: "var(--text-2)" }}>Gekozen: {tab}</p>
    </div>
  );
}
