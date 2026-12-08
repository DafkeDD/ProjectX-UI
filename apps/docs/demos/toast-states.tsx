"use client";
import { Button, Icon, ToastProvider, useToast } from "@projectx/ui";

function Knoppen() {
  const toast = useToast();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
      <Button
        onClick={() =>
          toast.promise(new Promise((klaar) => setTimeout(klaar, 1600)), {
            loading: "Gegevens synchroniseren…",
            success: "Alles is gesynchroniseerd",
            error: "Synchroniseren mislukt",
          })
        }
      >
        Synchroniseren
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          const id = toast.loading("Account aanmaken…");
          setTimeout(() => toast.update(id, { title: "Account aanmaken mislukt", tone: "red", description: "Het e-mailadres is al in gebruik." }), 1400);
        }}
      >
        Mislukt na laden
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({ title: "Bestand verwijderd", icon: <Icon name="trash" size={15} />, action: { label: "Ongedaan maken", onClick: () => toast.info("Bestand teruggezet") } })
        }
      >
        Met ongedaan maken
      </Button>
      <Button variant="secondary" onClick={() => toast.warning("Je bent offline", { description: "Wijzigingen worden bewaard tot je weer verbonden bent." })}>
        Offline
      </Button>
    </div>
  );
}

export default function Demo() {
  return (
    <ToastProvider>
      <Knoppen />
    </ToastProvider>
  );
}
