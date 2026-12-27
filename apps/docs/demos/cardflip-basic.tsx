"use client";
import { CardFlip } from "@projectx/ui";

const kant = (titel: string, tekst: string) => (
  <div style={{ display: "grid", gap: 6, minHeight: 120, alignContent: "center" }}>
    <strong style={{ fontSize: 16 }}>{titel}</strong>
    <span style={{ color: "var(--text-2)", fontSize: 13.5 }}>{tekst}</span>
  </div>
);

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, width: "100%", maxWidth: 640 }}>
      <CardFlip front={kant("Vraag", "Hoeveel thema's heeft ProjectX UI?")} back={kant("Antwoord", "Zes: DafkeDD, Neutraal, Oceaan, Roos, Bos en Terra.")} />
      <CardFlip trigger="hover" front={kant("Plan Pro", "€ 12 per maand")} back={kant("Inbegrepen", "Onbeperkte projecten, 50 GB opslag en voorrang bij hulp.")} />
      <CardFlip axis="x" label="Kaart kantelen" front={kant("Om de x-as", "Klik en hij kantelt naar achter.")} back={kant("Achterkant", "Nog een klik draait hem terug.")} />
    </div>
  );
}
