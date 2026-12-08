"use client";
import { useEffect, useState } from "react";
import { Button, TypingBubble } from "@projectx/ui";

export default function Demo() {
  const [stap, setStap] = useState(0);
  useEffect(() => {
    if (stap >= 2) return;
    const t = setTimeout(() => setStap((s) => s + 1), stap === 0 ? 700 : 1800);
    return () => clearTimeout(t);
  }, [stap]);
  return (
    <div style={{ display: "grid", gap: 8, width: 300 }}>
      <TypingBubble side="me">Hoe laat ben je er?</TypingBubble>
      {stap >= 1 && <TypingBubble typing={stap === 1}>Over 5 minuten, ik sta nog even aan te schuiven 🚗</TypingBubble>}
      <Button variant="ghost" size="sm" onClick={() => setStap(0)} style={{ justifySelf: "center", marginTop: 8 }}>
        Opnieuw
      </Button>
    </div>
  );
}
