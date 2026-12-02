import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function LabelDemo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Checkbox id="terms-label" />
      <Label htmlFor="terms-label">Ik ga akkoord met de voorwaarden</Label>
    </div>
  );
}
