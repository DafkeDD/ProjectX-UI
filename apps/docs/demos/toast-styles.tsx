"use client";
import * as React from "react";
import {
  Alert,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Icon,
  NotificationBell,
  ToastProvider,
  useToast,
} from "@projectx/ui";

function Stijlen() {
  const toast = useToast();
  const [teller, setTeller] = React.useState(2);
  const [alertZichtbaar, setAlertZichtbaar] = React.useState(false);
  const [nieuw, setNieuw] = React.useState(false);

  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 640 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
        <Button variant="secondary" onClick={() => toast.success("Opgeslagen", { description: "Je wijzigingen staan veilig." })}>
          1. Toast
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            toast.info("Nieuw bericht van Lena");
            setTimeout(() => toast.info("Nieuw bericht van Tom"), 250);
            setTimeout(() => toast.info("Nieuw bericht van Sara"), 500);
          }}
        >
          2. Gestapeld
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.promise(new Promise((klaar) => setTimeout(klaar, 1600)), {
              loading: "Rapport uploaden…",
              success: "Rapport geüpload",
              error: "Uploaden mislukt",
            })
          }
        >
          3. Met voortgang
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({ title: "Taak gearchiveerd", icon: <Icon name="archive" size={15} />, action: { label: "Ongedaan maken", onClick: () => toast.info("Taak teruggezet") } })
          }
        >
          4. Met actie
        </Button>
        <Button variant="secondary" onClick={() => setTeller((n) => n + 1)}>
          5. Bel met teller
        </Button>
        <Button variant="secondary" onClick={() => setAlertZichtbaar(true)}>
          6. Inline melding
        </Button>
        <Button variant="secondary" onClick={() => setNieuw(true)}>
          7. Badge
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">8. Venster</Button>
          </DialogTrigger>
          <DialogContent size="sm" animation="sheet">
            <DialogHeader>
              <DialogTitle>Update beschikbaar</DialogTitle>
              <DialogDescription>Versie 2.4 staat klaar. Herstart de app om hem te installeren.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Later</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Nu herstarten</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 12, border: "1px solid var(--border)", borderRadius: "var(--r-md)" }}>
        <NotificationBell count={teller} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}>
          Postvak
          {nieuw ? <Badge tone="accent">Nieuw</Badge> : null}
        </span>
        <Button variant="ghost" size="sm" style={{ marginLeft: "auto" }} onClick={() => { setTeller(0); setNieuw(false); setAlertZichtbaar(false); }}>
          Alles gelezen
        </Button>
      </div>

      {alertZichtbaar ? (
        <Alert tone="amber" title="Je opslag is bijna vol" onDismiss={() => setAlertZichtbaar(false)}>
          Nog 300 MB vrij. Ruim oude bestanden op of kies een groter abonnement.
        </Alert>
      ) : null}
    </div>
  );
}

export default function Demo() {
  return (
    <ToastProvider>
      <Stijlen />
    </ToastProvider>
  );
}
