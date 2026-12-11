"use client";
import * as React from "react";
import { BinList, Button } from "@projectx/ui";

const BESTANDEN = [
  { id: "q3", label: "Q3-rapport.pdf", color: "var(--red)" },
  { id: "notities", label: "Notities.txt", color: "var(--text-3)" },
  { id: "budget", label: "Budget.xlsx", color: "var(--amber)" },
  { id: "logo", label: "Logo-nieuw.svg", color: "var(--blue)" },
];

export default function Demo() {
  const [ronde, setRonde] = React.useState(0);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, width: "100%" }}>
      <BinList key={ronde} defaultItems={BESTANDEN} />
      <Button variant="ghost" size="sm" onClick={() => setRonde((n) => n + 1)}>
        Opnieuw
      </Button>
    </div>
  );
}
