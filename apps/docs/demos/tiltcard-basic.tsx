"use client";
import { TiltCard } from "@projectx/ui";

export default function Demo() {
  return (
    <TiltCard>
      <div
        style={{
          width: 260, height: 160, borderRadius: "var(--r-xl)", background: "var(--accent)", color: "var(--accent-fg)",
          display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 20, boxSizing: "border-box",
        }}
      >
        <span style={{ fontWeight: 800, letterSpacing: ".02em" }}>ProjectX</span>
        <span style={{ height: 22, margin: "0 -20px", background: "var(--accent-active)" }} />
        <span style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
          <span>•••• 4821</span>
          <span>12/29</span>
        </span>
      </div>
    </TiltCard>
  );
}
