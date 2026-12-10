"use client";
import { useState } from "react";
import { Icon, TabDock, TabDockItem } from "@projectx/ui";

const ITEMS = [
  { value: "start", label: "Start", icon: "home", color: "var(--blue)" },
  { value: "zoeken", label: "Zoeken", icon: "search", color: "var(--amber)" },
  { value: "bewaard", label: "Bewaard", icon: "heart", color: "var(--red)" },
  { value: "cijfers", label: "Cijfers", icon: "chart", color: "var(--green)" },
  { value: "profiel", label: "Profiel", icon: "user", color: "var(--violet)" },
] as const;

export default function Demo() {
  const [actief, setActief] = useState("start");
  return (
    <div style={{ display: "grid", gap: 26, justifyItems: "center", padding: "12px 0" }}>
      <TabDock variant="expand" value={actief} onValueChange={setActief} aria-label="Menu in kleur">
        {ITEMS.map((item) => (
          <TabDockItem key={item.value} value={item.value} color={item.color} icon={<Icon name={item.icon} size={18} />}>
            {item.label}
          </TabDockItem>
        ))}
      </TabDock>
      <TabDock variant="pill" value={actief} onValueChange={setActief} aria-label="Pil in kleur">
        {ITEMS.map((item) => (
          <TabDockItem key={item.value} value={item.value} color={item.color} icon={<Icon name={item.icon} size={19} />}>
            {item.label}
          </TabDockItem>
        ))}
      </TabDock>
    </div>
  );
}
