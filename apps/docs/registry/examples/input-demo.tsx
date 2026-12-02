import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function InputDemo() {
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 384 }}>
      <div style={{ display: "grid", gap: 8 }}>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" placeholder="naam@voorbeeld.be" />
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        <Label htmlFor="invalid">Met fout</Label>
        <Input id="invalid" aria-invalid="true" defaultValue="ongeldig" />
      </div>
      <Input disabled placeholder="Uitgeschakeld" />
    </div>
  );
}
