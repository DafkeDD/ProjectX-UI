import { Badge } from "@/components/ui/badge";

export default function BadgeDemo() {
  return (
    <>
      <Badge>Nieuw</Badge>
      <Badge variant="secondary">Concept</Badge>
      <Badge variant="success">Actief</Badge>
      <Badge variant="destructive">Fout</Badge>
      <Badge variant="outline">Outline</Badge>
    </>
  );
}
