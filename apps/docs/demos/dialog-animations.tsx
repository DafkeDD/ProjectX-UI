"use client";
import {
  Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  type DialogAnimation,
} from "@projectx/ui";

const SOORTEN: Array<[DialogAnimation, string, string]> = [
  ["fade", "Vervagen", "Het venster komt rustig tevoorschijn."],
  ["slide-up", "Omhoog schuiven", "Het venster schuift van onder naar zijn plek."],
  ["scale", "Schalen", "Het venster groeit vanuit het midden."],
  ["swing", "Zwaaien", "Het venster zwaait open als een luikje."],
  ["flip", "Omdraaien", "Het venster draait om zijn as naar voren."],
  ["blur", "Scherpstellen", "Het venster wordt van wazig scherp."],
  ["unfold", "Ontvouwen", "Het venster vouwt open als een brief."],
  ["rotate", "Draaien", "Het venster draait licht en valt op zijn plek."],
  ["sheet", "Bottom sheet", "Het venster schuift van onderaan het scherm in."],
  ["zoom", "Zoom vanaf de knop", "Het venster groeit uit de knop waarop je klikte."],
];

export default function Demo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8, width: "100%", maxWidth: 680 }}>
      {SOORTEN.map(([animatie, titel, tekst], i) => (
        <Dialog key={animatie}>
          <DialogTrigger asChild>
            <Button variant="secondary">
              {i + 1}. {titel}
            </Button>
          </DialogTrigger>
          <DialogContent size="sm" animation={animatie}>
            <DialogHeader>
              <DialogTitle>{titel}</DialogTitle>
              <DialogDescription>{tekst}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Annuleren</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Begrepen</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
