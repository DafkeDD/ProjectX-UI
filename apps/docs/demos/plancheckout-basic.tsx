"use client";
import { useState } from "react";
import { PlanCheckout } from "@projectx/ui";

export default function Demo() {
  // Een nieuwe key zet de kaart terug op het begin na "Klaar".
  const [ronde, setRonde] = useState(0);
  return (
    <PlanCheckout
      key={ronde}
      plan="Pro"
      amount={20}
      period="vandaag, daarna maandelijks"
      features={["Onbeperkt documenten herschrijven", "Voorrang bij support, 24/7", "Altijd opzegbaar met één tik"]}
      method={{ brand: "Visa", last4: "4242" }}
      onChangeMethod={() => undefined}
      email="maya@studio.be"
      onPay={() => new Promise((klaar) => setTimeout(klaar, 600))}
      onDone={() => setRonde((r) => r + 1)}
    />
  );
}
