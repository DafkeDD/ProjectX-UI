"use client";
import { Button, PricingCard, PricingGrid } from "@projectx/ui";

export default function Demo() {
  return (
    <PricingGrid style={{ maxWidth: 760 }}>
      <PricingCard
        name="Basis"
        price="€ 54,99"
        period="/ maand"
        action={<Button variant="secondary">Starten</Button>}
        secondaryAction={<Button variant="ghost">Meer info</Button>}
        features={["Basistoegang tot inhoud en middelen", "Hulp via e-mail binnen 48 uur", "Toegang tot de community", "Maandelijkse nieuwsbrief"]}
      />
      <PricingCard
        name="Zakelijk"
        price="€ 89,99"
        period="/ maand"
        badge="Populair"
        featured
        action={<Button>Starten</Button>}
        secondaryAction={<Button variant="secondary">Meer info</Button>}
        features={["Alles van Basis", "Voorrang bij hulp binnen 24 uur", "Gedeelde werkruimtes voor je team", "Uitgebreide rapporten", "Eigen integraties"]}
      />
      <PricingCard
        name="Onderneming"
        price="€ 94,99"
        period="/ maand"
        action={<Button variant="secondary">Starten</Button>}
        secondaryAction={<Button variant="ghost">Meer info</Button>}
        features={["Alles van Zakelijk", "Vaste contactpersoon", "Eigen opleidingen", "Beheer en audit per afdeling"]}
      />
    </PricingGrid>
  );
}
