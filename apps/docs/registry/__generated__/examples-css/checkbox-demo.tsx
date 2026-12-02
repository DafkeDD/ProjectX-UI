// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Checkbox } from "@/registry/css/checkbox";
import { Label } from "@/registry/css/label";

const row = { display: "flex", alignItems: "center", gap: 8 } as const;

export default function CheckboxDemo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={row}>
        <Checkbox id="c1" defaultChecked />
        <Label htmlFor="c1">Nieuwsbrief ontvangen</Label>
      </div>
      <div style={row}>
        <Checkbox id="c2" />
        <Label htmlFor="c2">Meldingen per e-mail</Label>
      </div>
      <div style={row}>
        <Checkbox id="c3" disabled />
        <Label htmlFor="c3">Uitgeschakeld</Label>
      </div>
    </div>
  );
}
