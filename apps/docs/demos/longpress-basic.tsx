"use client";
import { useState } from "react";
import { Icon, LongPressMenu } from "@projectx/ui";

export default function Demo() {
  const [laatste, setLaatste] = useState("Nog niets gekozen");
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 12, minHeight: 200, alignContent: "start" }}>
      <LongPressMenu
        label="Vakantiefoto"
        items={[
          { label: "Vastzetten", icon: <Icon name="mapPin" size={15} />, onSelect: () => setLaatste("Vastgezet") },
          { label: "Bewerken", icon: <Icon name="edit" size={15} />, onSelect: () => setLaatste("Bewerken") },
          { label: "Delen", icon: <Icon name="share" size={15} />, onSelect: () => setLaatste("Gedeeld") },
          { label: "Verwijderen", icon: <Icon name="trash" size={15} />, danger: true, onSelect: () => setLaatste("Verwijderd") },
        ]}
      >
        <Icon name="image" size={26} />
      </LongPressMenu>
      <span style={{ fontSize: 13, color: "var(--text-3)" }}>{laatste}</span>
    </div>
  );
}
