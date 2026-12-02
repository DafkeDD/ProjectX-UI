"use client";
import { useState } from "react";
import { Button, Icon } from "@projectx/ui";
import { Dock, DockItem } from "@projectx/ui/motion";

const ITEMS = [
  { icon: "home", label: "Start" },
  { icon: "search", label: "Zoeken" },
  { icon: "calendar", label: "Agenda" },
  { icon: "mail", label: "Berichten" },
  { icon: "chart", label: "Rapporten" },
  { icon: "settings", label: "Instellingen" },
] as const;

export default function Demo() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "grid", placeItems: "center", padding: "16px 0" }}>
      <Dock
        variant="radial"
        open={open}
        center={
          <Button
            variant="primary"
            aria-label={open ? "Menu sluiten" : "Menu openen"}
            aria-expanded={open}
            onClick={() => setOpen((waarde) => !waarde)}
            icon={<Icon name={open ? "x" : "plus"} />}
            style={{ width: 52, height: 52, borderRadius: "50%" }}
          />
        }
      >
        {ITEMS.map((item) => (
          <DockItem key={item.label} label={item.label}>
            <Icon name={item.icon} size={22} />
          </DockItem>
        ))}
      </Dock>
    </div>
  );
}
