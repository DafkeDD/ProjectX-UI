"use client";
import { useState } from "react";
import { Icon, TabDock, TabDockAction, TabDockItem, Text } from "@projectx/ui";
import type { TabDockVariant } from "@projectx/ui";

const STIJLEN: Array<{ variant: TabDockVariant; titel: string; start: string; midden?: boolean }> = [
  { variant: "pill", titel: "1 · Schuivende pil", start: "home" },
  { variant: "lift", titel: "2 · Stuiteren", start: "likes" },
  { variant: "notch", titel: "3 · Bult in de rand", start: "maken" },
  { variant: "spotlight", titel: "4 · Spotlight", start: "profiel" },
  { variant: "plain", titel: "5 · Zwevende middenknop", start: "home", midden: true },
];

function Balk({ variant, start, midden }: { variant: TabDockVariant; start: string; midden?: boolean }) {
  const [actief, setActief] = useState(start);
  return (
    <TabDock variant={variant} value={actief} onValueChange={setActief} aria-label={`Menu ${variant}`}>
      <TabDockItem value="home" icon={<Icon name="home" size={19} />}>Start</TabDockItem>
      <TabDockItem value="likes" icon={<Icon name="heart" size={19} />}>Favorieten</TabDockItem>
      {midden ? (
        <TabDockAction label="Maken">
          <Icon name="plus" size={22} />
        </TabDockAction>
      ) : (
        <TabDockItem value="maken" icon={<Icon name="plus" size={19} />}>Maken</TabDockItem>
      )}
      <TabDockItem value="profiel" icon={<Icon name="user" size={19} />}>Profiel</TabDockItem>
      <TabDockItem value="meldingen" icon={<Icon name="bell" size={19} />} badge={3}>Meldingen</TabDockItem>
    </TabDock>
  );
}

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 34, justifyItems: "center", paddingTop: 18 }}>
      {STIJLEN.map((stijl) => (
        <div key={stijl.variant} style={{ display: "grid", gap: 26, justifyItems: "center", width: "100%" }}>
          <Text variant="small" tone="muted" style={{ fontWeight: 650, letterSpacing: ".04em", textTransform: "uppercase", fontSize: 11 }}>
            {stijl.titel}
          </Text>
          <Balk variant={stijl.variant} start={stijl.start} midden={stijl.midden} />
        </div>
      ))}
    </div>
  );
}
