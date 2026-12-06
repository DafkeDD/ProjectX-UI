"use client";
import { SignInCard } from "@projectx/ui";

export default function Demo() {
  return (
    <SignInCard
      brand="Dafke NV"
      headline="Welkom terug."
      cardLabel="Personeel"
      onSignIn={() => new Promise<string>((resolve) => setTimeout(() => resolve("Onbekend e-mailadres of fout wachtwoord."), 700))}
    />
  );
}
