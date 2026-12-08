"use client";
import { Button, Icon, ProfileCard } from "@projectx/ui";

const rij = { display: "flex", alignItems: "center", gap: 10, padding: "6px 0" } as const;

export default function Demo() {
  return (
    <ProfileCard
      name="Joke Wouters"
      handle="@joke.wouters"
      verified
      stats={[
        { label: "Volgers", value: "15.463" },
        { label: "Volgend", value: 15 },
        { label: "Berichten", value: 114 },
        { label: "Uurtarief", value: "€149" },
      ]}
      about="AI-engineer met 5 jaar ervaring in intelligente systemen. Graag bezig met taalmodellen, computer vision en ML in productie."
      links={
        <>
          <Icon name="link" size={14} />
          <Icon name="mail" size={14} />
          <Icon name="globe" size={14} />
        </>
      }
      location="Gent, België"
      tabs={[
        {
          id: "ervaring",
          label: "Ervaring",
          content: (
            <div>
              <div style={rij}><Icon name="building" size={15} /> Onderzoekslab Gent (2022–2025)</div>
              <div style={rij}><Icon name="building" size={15} /> Studio Noord (2020–2022)</div>
            </div>
          ),
        },
        {
          id: "vaardigheden",
          label: "Vaardigheden",
          content: (
            <div>
              <div style={rij}><Icon name="layers" size={15} /> MLOps en Kubernetes</div>
              <div style={rij}><Icon name="eye" size={15} /> Computer vision</div>
            </div>
          ),
        },
        { id: "reviews", label: "Reviews", content: <p style={{ margin: 0 }}>★★★★★ "Heldere uitleg en snelle hulp."</p> },
      ]}
      action={<Button>Mentorsessie boeken</Button>}
    />
  );
}
