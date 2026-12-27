"use client";
import * as React from "react";
import { FunnelChart } from "@projectx/ui";

const euro = (n: number) => new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

export default function Demo() {
  const [sel, setSel] = React.useState<number | undefined>(2);
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <FunnelChart
        label="Verkooptrechter"
        format={euro}
        selected={sel}
        onSelect={(_, i) => setSel(i)}
        stages={[
          { label: "Lead", value: 2370000, meta: "48 deals" },
          { label: "Demo", value: 1640000, meta: "31 deals" },
          { label: "Voorstel", value: 980000, meta: "17 deals" },
          { label: "Onderhandeling", value: 540000, meta: "8 deals" },
          { label: "Gewonnen", value: 370000, meta: "5 deals" },
        ]}
      />
    </div>
  );
}
