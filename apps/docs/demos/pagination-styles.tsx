"use client";
import { useState } from "react";
import { Pagination, type PaginationVariant } from "@projectx/ui";

const STIJLEN: PaginationVariant[] = ["classic", "pills", "bordered", "track", "segmented", "dots", "progress", "steps"];

function Rij({ variant, nr }: { variant: PaginationVariant; nr: number }) {
  const [page, setPage] = useState(3);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", background: "var(--surface)" }}>
      <span style={{ width: 22, height: 22, display: "grid", placeItems: "center", borderRadius: 99, background: "var(--surface-2)", fontSize: 12, fontWeight: 700 }}>{nr}</span>
      <span style={{ width: 90, fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>{variant}</span>
      <Pagination variant={variant} page={page} pageCount={5} onPageChange={setPage} aria-label={`Paginering ${variant}`} style={{ flex: 1 }} />
    </div>
  );
}

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 560 }}>
      {STIJLEN.map((v, i) => (
        <Rij key={v} variant={v} nr={i + 1} />
      ))}
    </div>
  );
}
