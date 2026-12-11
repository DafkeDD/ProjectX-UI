"use client";
import { useState } from "react";
import { Button, Icon, Stepper, Text, type StepperVariant } from "@projectx/ui";

const STAPPEN = [
  { label: "Mandje", icon: <Icon name="cart" /> },
  { label: "Adres", icon: <Icon name="mapPin" /> },
  { label: "Betalen", icon: <Icon name="creditcard" /> },
  { label: "Klaar", icon: <Icon name="checkCircle" /> },
];
const BESTELLING = [{ label: "Besteld" }, { label: "Ingepakt" }, { label: "Verzonden" }, { label: "Geleverd" }];

const STIJLEN: { variant: StepperVariant; titel: string }[] = [
  { variant: "numbered", titel: "Genummerd" },
  { variant: "segments", titel: "Segmentbalk" },
  { variant: "icons", titel: "Iconen" },
  { variant: "tracking", titel: "Bestellijn" },
  { variant: "breadcrumb", titel: "Pijlkruimels" },
  { variant: "ring", titel: "Ring" },
];

export default function Demo() {
  const [stap, setStap] = useState(1);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        {STIJLEN.map(({ variant, titel }) => (
          <div key={variant} style={{ display: "grid", gap: 14, padding: 16, borderRadius: "var(--r-lg)", border: "1px solid var(--border)", background: "var(--surface)" }}>
            <Text variant="small" weight="semibold">
              {titel}
            </Text>
            <Stepper
              variant={variant}
              steps={variant === "tracking" ? BESTELLING : STAPPEN}
              current={variant === "tracking" ? Math.min(stap, 3) : stap}
              onStepClick={setStap}
              aria-label={`Voortgang ${titel.toLowerCase()}`}
            />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        <Button variant="secondary" size="sm" disabled={stap === 0} onClick={() => setStap((s) => Math.max(0, s - 1))}>
          Terug
        </Button>
        <Button size="sm" onClick={() => setStap((s) => (s >= STAPPEN.length ? 0 : s + 1))}>
          {stap >= STAPPEN.length ? "Opnieuw" : "Volgende"}
        </Button>
      </div>
    </div>
  );
}
