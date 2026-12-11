"use client";
import { useState } from "react";
import { Button, Card, Icon, PushMenu } from "@projectx/ui";

const LINKS = ["Start", "Ontdekken", "Bibliotheek", "Instellingen"];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [pagina, setPagina] = useState("Start");
  return (
    <PushMenu
      open={open}
      onOpenChange={setOpen}
      label="Hoofdmenu"
      style={{ width: "100%", maxWidth: 420, height: 380 }}
      menu={LINKS.map((link) => (
        <button
          key={link}
          type="button"
          aria-current={pagina === link ? "page" : undefined}
          onClick={() => {
            setPagina(link);
            setOpen(false);
          }}
        >
          {link}
        </button>
      ))}
    >
      <div style={{ padding: 16, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button size="sm" variant="ghost" aria-label="Menu openen" aria-expanded={open} icon={<Icon name="menu" />} onClick={() => setOpen(true)} />
          <strong style={{ fontSize: 15 }}>{pagina}</strong>
        </div>
        <Card style={{ height: 110, background: "var(--accent-tint-2)", border: 0 }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          <Card style={{ height: 70 }} />
          <Card style={{ height: 70 }} />
          <Card style={{ height: 70 }} />
        </div>
        <Card style={{ height: 60 }} />
      </div>
    </PushMenu>
  );
}
