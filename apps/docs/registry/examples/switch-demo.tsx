import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SwitchDemo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Switch id="notifications" defaultChecked />
      <Label htmlFor="notifications">Meldingen</Label>
    </div>
  );
}
