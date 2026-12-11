"use client";
import { useState } from "react";
import { Card, EvasiveButton, Field, Input, Text } from "@projectx/ui";

export default function Demo() {
  const [email, setEmail] = useState("");
  const [wachtwoord, setWachtwoord] = useState("");
  const [binnen, setBinnen] = useState(false);
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  const klaar = emailOk && wachtwoord.length >= 8;
  const half = emailOk || wachtwoord.length >= 8;

  if (binnen) {
    return (
      <Card style={{ padding: 24, maxWidth: 360, width: "100%", textAlign: "center", display: "grid", gap: 8 }}>
        <Text weight="semibold">Je bent binnen!</Text>
        <Text variant="small" tone="muted">
          Aangemeld als {email}
        </Text>
        <button type="button" onClick={() => (setBinnen(false), setWachtwoord(""))} style={{ justifySelf: "center", border: 0, background: "none", color: "var(--accent)", cursor: "pointer", font: "inherit", fontSize: 13 }}>
          Opnieuw proberen
        </button>
      </Card>
    );
  }

  return (
    <Card style={{ padding: 22, maxWidth: 360, width: "100%" }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (klaar) setBinnen(true);
        }}
        style={{ display: "grid", gap: 14 }}
      >
        <div>
          <Text weight="semibold">Welkom terug</Text>
          <Text variant="small" tone="muted">
            Vul beide velden in, dan blijft de knop eindelijk stilstaan.
          </Text>
        </div>
        <Field label="E-mailadres">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="naam@bedrijf.be" autoComplete="email" />
        </Field>
        <Field label="Wachtwoord">
          <Input type="password" value={wachtwoord} onChange={(e) => setWachtwoord(e.target.value)} placeholder="Minstens 8 tekens" autoComplete="current-password" />
        </Field>
        <EvasiveButton ready={klaar} hint={klaar ? "Gevangen. Klik maar." : half ? "Bijna: hij wordt al moe." : "Vul beide velden in om hem te kalmeren."}>
          Aanmelden
        </EvasiveButton>
      </form>
    </Card>
  );
}
