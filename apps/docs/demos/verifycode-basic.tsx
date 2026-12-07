"use client";
import { useState } from "react";
import { Text, VerifyCode } from "@projectx/ui";

export default function Demo() {
  const [sleutel, setSleutel] = useState(0);
  const [melding, setMelding] = useState<string>();

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 12, width: "100%" }}>
      <VerifyCode
        key={sleutel}
        destination="+32 470 •• •• 86"
        onVerify={(code) => new Promise((klaar) => setTimeout(() => klaar(code === "3434"), 900))}
        onResend={() => setMelding("Nieuwe code verstuurd.")}
        onContinue={() => {
          setMelding("Verder naar de volgende stap.");
          setSleutel((k) => k + 1);
        }}
      />
      {melding && <Text variant="small" tone="muted">{melding}</Text>}
    </div>
  );
}
