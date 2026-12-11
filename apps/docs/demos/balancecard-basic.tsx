"use client";
import { useState } from "react";
import { BalanceCard, Button, Text } from "@projectx/ui";

const BEWEGINGEN = [
  { label: "Loon ontvangen", bedrag: 2450 },
  { label: "Huur december", bedrag: -1390 },
  { label: "Boodschappen", bedrag: -186.4 },
  { label: "Abonnementen", bedrag: -54.99 },
  { label: "Etentje", bedrag: -72.5 },
];

export default function Demo() {
  const [saldo, setSaldo] = useState(42.4);
  const [log, setLog] = useState<{ label: string; bedrag: number }[]>([]);
  const geld = (n: number) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", signDisplay: "always" }).format(n);
  const doe = (b: (typeof BEWEGINGEN)[number]) => {
    setSaldo((s) => Math.max(0, Math.round((s + b.bedrag) * 100) / 100));
    setLog((l) => [b, ...l].slice(0, 4));
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", alignItems: "flex-start", width: "100%" }}>
      <BalanceCard balance={saldo} style={{ flex: "1 1 260px" }} aria-label="Saldokaart" />
      <div style={{ display: "grid", gap: 8, flex: "1 1 220px", maxWidth: 300 }}>
        <Text variant="small" weight="semibold">
          Speel een maand af
        </Text>
        {BEWEGINGEN.map((b) => (
          <Button key={b.label} size="sm" variant={b.bedrag > 0 ? "primary" : "secondary"} onClick={() => doe(b)} style={{ justifyContent: "space-between" }}>
            <span>{b.label}</span>
            <span>{geld(b.bedrag)}</span>
          </Button>
        ))}
        {log.length > 0 && (
          <Text variant="small" tone="muted" aria-live="polite">
            Laatste: {log[0].label} ({geld(log[0].bedrag)})
          </Text>
        )}
      </div>
    </div>
  );
}
