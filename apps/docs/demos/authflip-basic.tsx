"use client";
import { useState } from "react";
import { AuthFlip, Button, Checkbox, Field, Input, Text, useAuthFlip } from "@projectx/ui";

function Wissel({ naar, children }: { naar: "signin" | "signup"; children: React.ReactNode }) {
  const flip = useAuthFlip();
  return (
    <button type="button" onClick={() => flip?.setMode(naar)} style={{ border: 0, background: "none", padding: 0, color: "var(--accent)", font: "inherit", fontWeight: 600, cursor: "pointer" }}>
      {children}
    </button>
  );
}

export default function Demo() {
  const [melding, setMelding] = useState("");
  const verstuur = (tekst: string) => (e: React.FormEvent) => {
    e.preventDefault();
    setMelding(tekst);
  };
  return (
    <div style={{ display: "grid", gap: 10, justifyItems: "center", width: "100%" }}>
      <AuthFlip
        signIn={
          <form onSubmit={verstuur("Welkom terug!")} style={{ display: "grid", gap: 12 }}>
            <div>
              <Text variant="small" tone="muted">
                Fijn dat je er weer bent
              </Text>
              <Text as="h3" weight="bold" style={{ fontSize: 22, margin: 0 }}>
                Welkom terug.
              </Text>
            </div>
            <Field label="E-mailadres">
              <Input type="email" placeholder="naam@bedrijf.be" autoComplete="email" />
            </Field>
            <Field label="Wachtwoord">
              <Input type="password" placeholder="Je wachtwoord" autoComplete="current-password" />
            </Field>
            <Checkbox label="Onthoud mij" defaultChecked />
            <Button type="submit">Aanmelden</Button>
            <Text variant="small" tone="muted" style={{ textAlign: "center" }}>
              Nieuw hier? <Wissel naar="signup">Maak een account</Wissel>
            </Text>
          </form>
        }
        signUp={
          <form onSubmit={verstuur("Account gemaakt!")} style={{ display: "grid", gap: 12 }}>
            <div>
              <Text variant="small" tone="muted">
                Een nieuw begin
              </Text>
              <Text as="h3" weight="bold" style={{ fontSize: 22, margin: 0 }}>
                Maak het je thuis.
              </Text>
            </div>
            <Field label="Volledige naam">
              <Input placeholder="Sam Wouters" autoComplete="name" />
            </Field>
            <Field label="E-mailadres">
              <Input type="email" placeholder="naam@bedrijf.be" autoComplete="email" />
            </Field>
            <Field label="Wachtwoord">
              <Input type="password" placeholder="Minstens 8 tekens" autoComplete="new-password" />
            </Field>
            <Button type="submit">Account maken</Button>
            <Text variant="small" tone="muted" style={{ textAlign: "center" }}>
              Al een account? <Wissel naar="signin">Meld je aan</Wissel>
            </Text>
          </form>
        }
      />
      <Text variant="small" tone="muted" aria-live="polite">
        {melding}
      </Text>
    </div>
  );
}
