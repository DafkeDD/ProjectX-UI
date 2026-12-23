"use client";
import { StarButton } from "@projectx/ui";

export default function Demo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
      <StarButton count={23} label="Ster deze thread" />
      <StarButton count={128} defaultPressed label="Ster dit project" />
      <StarButton size="sm" label="Favoriet" />
    </div>
  );
}
