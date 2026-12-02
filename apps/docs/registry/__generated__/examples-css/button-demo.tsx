// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { MailIcon, PlusIcon } from "lucide-react";

import { Button } from "@/registry/css/button";

export default function ButtonDemo() {
  return (
    <>
      <Button>Standaard</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Verwijderen</Button>
      <Button variant="link">Link</Button>
      <Button size="sm">
        <MailIcon /> Klein
      </Button>
      <Button size="icon" variant="outline" aria-label="Toevoegen">
        <PlusIcon />
      </Button>
    </>
  );
}
