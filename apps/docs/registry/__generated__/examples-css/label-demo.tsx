// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Checkbox } from "@/registry/css/checkbox";
import { Label } from "@/registry/css/label";

export default function LabelDemo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Checkbox id="terms-label" />
      <Label htmlFor="terms-label">Ik ga akkoord met de voorwaarden</Label>
    </div>
  );
}
