"use client";
import { useState } from "react";
import { Card, PageTransition, Segmented } from "@projectx/ui";

const PAGINAS = {
  team: { titel: "Team", tekst: "Drie verkopers, 84% van het kwartaaldoel gehaald." },
  facturen: { titel: "Facturen", tekst: "€ 70,9k openstaand, waarvan € 22,6k te laat." },
  berichten: { titel: "Berichten", tekst: "Vier gesprekken, één wacht op antwoord." },
} as const;

type Sleutel = keyof typeof PAGINAS;

export default function Demo() {
  const [pagina, setPagina] = useState<Sleutel>("team");
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 460 }}>
      <Segmented
        value={pagina}
        onValueChange={(waarde) => setPagina(waarde as Sleutel)}
        options={[
          { value: "team", label: "Team" },
          { value: "facturen", label: "Facturen" },
          { value: "berichten", label: "Berichten" },
        ]}
      />
      <PageTransition pageKey={pagina}>
        <Card style={{ padding: 20 }}>
          <strong style={{ fontSize: 16 }}>{PAGINAS[pagina].titel}</strong>
          <p style={{ margin: "6px 0 0", color: "var(--text-3)", fontSize: 14 }}>{PAGINAS[pagina].tekst}</p>
        </Card>
      </PageTransition>
    </div>
  );
}
