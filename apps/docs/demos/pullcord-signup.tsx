"use client";
import { useState } from "react";
import { Button, Field, Input, PullCord, Text } from "@projectx/ui";

export default function Demo() {
  const [klaar, setKlaar] = useState(false);
  return (
    <PullCord label="Licht" hint="Trek aan het koord om het licht aan te doen." style={{ maxWidth: 520, margin: "0 auto" }}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setKlaar(true);
        }}
        style={{ display: "grid", gap: 12, padding: 20, borderRadius: "var(--r-xl)", border: "1px solid var(--border)", background: "var(--surface)", boxShadow: "var(--sh-md)" }}
      >
        <div>
          <Text weight="semibold">{klaar ? "Account gemaakt" : "Maak je account"}</Text>
          <Text variant="small" tone="muted">
            {klaar ? "Welkom! Je krijgt zo een mail." : "Het licht is aan. Laten we beginnen."}
          </Text>
        </div>
        {!klaar && (
          <>
            <Field label="Naam">
              <Input placeholder="Sam Wouters" autoComplete="name" />
            </Field>
            <Field label="E-mailadres">
              <Input type="email" placeholder="sam@dafke.be" autoComplete="email" />
            </Field>
            <Field label="Wachtwoord">
              <Input type="password" placeholder="Minstens 8 tekens" autoComplete="new-password" />
            </Field>
            <Button type="submit">Account maken</Button>
          </>
        )}
      </form>
    </PullCord>
  );
}
