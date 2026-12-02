import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function TextareaDemo() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 384 }}>
      <Label htmlFor="message">Bericht</Label>
      <Textarea id="message" placeholder="Typ je bericht…" />
    </div>
  );
}
