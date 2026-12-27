"use client";
import * as React from "react";
import { Button, PasswordGate } from "@projectx/ui";

export default function Demo() {
  const [klaar, setKlaar] = React.useState(false);
  return (
    <form
      style={{ display: "grid", gap: 14, width: "100%", maxWidth: 340 }}
      onSubmit={(e) => { e.preventDefault(); setKlaar(true); }}
    >
      <strong>Word lid van Topspin</strong>
      <PasswordGate onValueChange={() => setKlaar(false)} />
      <Button type="submit">{klaar ? "Account gemaakt ✓" : "Account maken"}</Button>
    </form>
  );
}
