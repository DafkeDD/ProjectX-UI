"use client";
import { useState } from "react";
import { BottomNav, BottomNavItem, Icon, type BottomNavProps } from "@projectx/ui";

const ITEMS = [
  { id: "home", label: "Start", icon: "home" },
  { id: "zoek", label: "Zoeken", icon: "search" },
  { id: "map", label: "Bestanden", icon: "folder" },
  { id: "meld", label: "Meldingen", icon: "bell" },
  { id: "ik", label: "Profiel", icon: "user" },
] as const;

const STIJLEN: Array<{ titel: string; indicator: NonNullable<BottomNavProps["indicator"]>; fab?: boolean }> = [
  { titel: "Stipje", indicator: "dot" },
  { titel: "Onderlijn", indicator: "underline" },
  { titel: "Getint vlak", indicator: "tile" },
  { titel: "Uitrekkende tab", indicator: "expand" },
  { titel: "Actieknop in het midden", indicator: "dot", fab: true },
  { titel: "Effen balk", indicator: "solid", fab: true },
];

function Balk({ indicator, fab }: { indicator: NonNullable<BottomNavProps["indicator"]>; fab?: boolean }) {
  const [actief, setActief] = useState("zoek");
  const items = fab ? [ITEMS[0], ITEMS[1], null, ITEMS[3], ITEMS[4]] : ITEMS;
  return (
    <div style={{ position: "relative", height: 92, borderRadius: 16, background: "var(--surface-2)", overflow: "hidden" }}>
      <BottomNav always floating indicator={indicator} safeArea={false} aria-label={`Menu ${indicator}${fab ? " met actieknop" : ""}`} style={{ position: "absolute" }}>
        {items.map((item) =>
          item ? (
            <BottomNavItem key={item.id} icon={<Icon name={item.icon} size={19} />} active={actief === item.id} onClick={() => setActief(item.id)}>
              {item.label}
            </BottomNavItem>
          ) : (
            <BottomNavItem key="nieuw" fab icon={<Icon name="plus" size={20} />}>
              Nieuw
            </BottomNavItem>
          )
        )}
      </BottomNav>
    </div>
  );
}

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: 14, width: "100%" }}>
      {STIJLEN.map((s) => (
        <div key={s.titel} style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{s.titel}</span>
          <Balk indicator={s.indicator} fab={s.fab} />
        </div>
      ))}
    </div>
  );
}
