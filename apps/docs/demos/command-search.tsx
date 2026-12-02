"use client";
import { useState } from "react";
import {
  CommandDialog, CommandEmpty, CommandFooter, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandTrigger, Icon, Kbd,
} from "@projectx/ui";

const PAGINAS = [
  { label: "Dashboard", icon: "dashboard" },
  { label: "Klanten", icon: "users" },
  { label: "Facturen", icon: "euro" },
  { label: "Tickets", icon: "ticket" },
  { label: "Instellingen", icon: "settings" },
] as const;

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [gekozen, setGekozen] = useState<string | null>(null);

  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
      <CommandTrigger placeholder="Zoeken…" onClick={() => setOpen(true)} />
      <span style={{ fontSize: 13, color: "var(--text-3)" }}>
        Druk <Kbd keys={["mod", "K"]} /> waar je ook bent{gekozen && ` · gekozen: ${gekozen}`}
      </span>

      <CommandDialog open={open} onOpenChange={setOpen} aria-label="Zoeken">
        <CommandInput placeholder="Zoek een pagina…" />
        <CommandList>
          <CommandEmpty>Niets gevonden.</CommandEmpty>
          <CommandGroup heading="Pagina's">
            {PAGINAS.map((pagina) => (
              <CommandItem
                key={pagina.label}
                icon={<Icon name={pagina.icon} />}
                onSelect={() => {
                  setGekozen(pagina.label);
                  setOpen(false);
                }}
              >
                {pagina.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
        <CommandFooter>
          <span><Kbd keys={["↑", "↓"]} /> navigeren</span>
          <span><Kbd keys={["enter"]} /> kiezen</span>
          <span><Kbd keys={["Esc"]} /> sluiten</span>
        </CommandFooter>
      </CommandDialog>
    </div>
  );
}
