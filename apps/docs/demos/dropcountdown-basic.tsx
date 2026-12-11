"use client";
import { useState } from "react";
import { Button, DropCountdown } from "@projectx/ui";

function Hoodie() {
  return (
    <svg viewBox="0 0 120 100" width="150" height="125" aria-hidden="true">
      <path d="M42 14c4 10 32 10 36 0l24 12 12 30-16 6-4-12v46H26V50l-4 12-16-6 12-30z" fill="var(--text-3)" />
      <path d="M46 14c3 14 25 14 28 0" fill="none" stroke="var(--surface)" strokeWidth="3" />
      <path d="M44 74h32v14H44z" fill="none" stroke="var(--surface)" strokeWidth="2.5" />
      <path d="M55 30v14M65 30v14" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Demo() {
  const [doel, setDoel] = useState(() => Date.now() + 10_000);
  const [gekocht, setGekocht] = useState(false);
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "center", width: "100%" }}>
      <DropCountdown
        key={doel}
        to={doel}
        title="Zware hoodie"
        subtitle="Drop 07 · Chroomgrijs"
        tag="Beperkt"
        media={<Hoodie />}
        onAction={() => setGekocht(true)}
      />
      <Button size="sm" variant="ghost" onClick={() => (setDoel(Date.now() + 10_000), setGekocht(false))}>
        {gekocht ? "In je mandje. Opnieuw aftellen" : "Opnieuw aftellen"}
      </Button>
    </div>
  );
}
