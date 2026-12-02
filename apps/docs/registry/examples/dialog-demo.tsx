import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
