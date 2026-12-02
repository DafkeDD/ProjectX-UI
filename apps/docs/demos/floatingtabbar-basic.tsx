"use client";
import { useState } from "react";
import { Button, FloatingTabBar, FloatingTabBarItem, Icon } from "@projectx/ui";

export default function Demo() {
  const [tab, setTab] = useState("overzicht");
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "center" }}>
      <FloatingTabBar
        value={tab}
        onValueChange={setTab}
        aria-label="Secties"
        action={<Button aria-label="Nieuw" icon={<Icon name="plus" />} style={{ width: 42, height: 42, borderRadius: "50%" }} />}
      >
        <FloatingTabBarItem value="overzicht" dot>Overzicht</FloatingTabBarItem>
        <FloatingTabBarItem value="pijplijn">Pijplijn</FloatingTabBarItem>
        <FloatingTabBarItem value="contacten">Contacten</FloatingTabBarItem>
        <FloatingTabBarItem value="taken">Taken</FloatingTabBarItem>
      </FloatingTabBar>
      <span style={{ fontSize: 13, color: "var(--text-3)" }}>Gekozen: {tab}</span>
    </div>
  );
}
