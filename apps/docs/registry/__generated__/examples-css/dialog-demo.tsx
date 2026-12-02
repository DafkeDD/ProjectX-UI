// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Button } from "@/registry/css/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/css/dialog";
import { Input } from "@/registry/css/input";
import { Label } from "@/registry/css/label";

export default function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Profiel bewerken</Button>
      </DialogTrigger>
      <DialogContent closeLabel="Sluiten">
        <DialogHeader>
          <DialogTitle>Profiel bewerken</DialogTitle>
          <DialogDescription>Pas je gegevens aan en klik op opslaan.</DialogDescription>
        </DialogHeader>
        <div style={{ display: "grid", gap: 8 }}>
          <Label htmlFor="dialog-name">Naam</Label>
          <Input id="dialog-name" defaultValue="Davey" />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Annuleren</Button>
          </DialogClose>
          <Button>Opslaan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
