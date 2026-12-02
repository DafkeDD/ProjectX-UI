// GEGENEREERD door scripts/build-registry.mjs – niet aanpassen.
import { Label } from "@/registry/css/label";
import { Switch } from "@/registry/css/switch";

export default function SwitchDemo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Switch id="notifications" defaultChecked />
      <Label htmlFor="notifications">Meldingen</Label>
    </div>
  );
}
