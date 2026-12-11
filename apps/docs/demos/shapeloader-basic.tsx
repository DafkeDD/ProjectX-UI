"use client";
import { ShapeLoader } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "flex", alignItems: "end", justifyContent: "center", gap: 48, flexWrap: "wrap" }}>
      <ShapeLoader size="sm" showLabel={false} label="Laden" />
      <ShapeLoader label="Je werkruimte wordt klaargezet…" />
      <ShapeLoader size="lg" label="Bijna klaar" />
    </div>
  );
}
