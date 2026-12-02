// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Label } from "@/registry/css/label";
import { Textarea } from "@/registry/css/textarea";

export default function TextareaDemo() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 384 }}>
      <Label htmlFor="message">Bericht</Label>
      <Textarea id="message" placeholder="Typ je bericht…" />
    </div>
  );
}
